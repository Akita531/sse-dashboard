import { spawn } from "node:child_process";
import { realpath, stat } from "node:fs/promises";
import path from "node:path";
import type { LaunchResult } from "../../shared/models'/api/launch'Types.ts";
import { randomUUID } from "node:crypto";

export async function launch(launchPath: unknown): Promise<LaunchResult>{
    const validationResult = await validatePath(launchPath);
    if(validationResult.error || !validationResult.dir){
        return { status: 400, error: validationResult.error};
    }

    const dockerHealthy = await checkDockerHealth();
    if(!dockerHealthy){
        return { status: 503, error: "docker is offline or unreachable" };
    }

    const launchId = randomUUID();
    const newTerminal = await openTerminal(buildDockerArgs(validationResult.dir, launchId));
    if(!newTerminal){
        return { launchId: launchId, status: 503, error: "Could not open terminal" };
    }

    return { launchId: launchId };
}

export function checkDockerHealth(): Promise<boolean> {
    return new Promise((resolve) => {
        const childProcess = spawn('docker', ['info'], {
            stdio: 'ignore',
            windowsHide: true,
            timeout: 5000
        });

        // when process has stopped
        childProcess.on('exit', (code) => resolve(code === 0));
        // When process cannot start at all
        childProcess.on('error', (code) => resolve(false));
    })
}

type CwdResult = {
    dir?: string,
    error?: string
}

export async function validatePath(input: unknown): Promise<CwdResult> {
    if(typeof input !== 'string' || input.trim() === ''){
        return { error: 'Folder is required' }
    }

    const resolvedPath = path.resolve(input.trim()); // makes the path absolute, relative to the folder the backend was started in.
    try{
        const pathStats = await stat(resolvedPath); // Gets info of the path, throws error if it doesn't exist
        if(!pathStats.isDirectory()){
            return { error: `Not a folder ${resolvedPath}` };
        }
        const dir = await realpath(resolvedPath); // follows symlinks and junctions to the folder. Also fixes casing. This is so the correct existing folder would get mounted into the container.
        return { dir: dir };
    } catch {
        return { error: `Folder not found ${resolvedPath}` };
    }
}

export function buildDockerArgs(dir: string, launchId: string): string[]{
    const SettingsFile = path.resolve(import.meta.dirname, '../../sandbox-docker/sandbox-settings.json');
    return [
        'run', // start new container
        '-it', // -i keeps stdin open, -t gives a terminal
        '--rm', // container is deleted when it exits, only volume is left
        '--cap-add=NET_ADMIN', '--cap-add=NET_RAW', // linux stuff, some root permissions that firewall script needs for iptables. Only firewall script will use these, otherwise container runs as normal user
        '-v', `${dir}:/workspace`, // binds mount to the folder that you want to work on
        '-w', '/workspace', // starts work in the specified folder, in this case /workspace,
        '-v', `${SettingsFile}:/dashboard/settings.json:ro`, // where sandbox settings file goes to in the container. ro is read only.
        '-v', 'ccd-claude-config:/home/node/.claude', // name volume, it's so the login to claude from container remains until next session 
        '-e', 'CLAUDE_CONFIG_DIR=/home/node/.claude', // env var for claude's config and login.
        '-e', `CCD_LAUNCH_ID=${launchId}`, // launch id to put in hooks requests so we can identify that the request came from a sandbox and not some random process.
        'ccd-sandbox', // image name. everything before it is a docker option, everything after is command in the container.
        '/usr/local/bin/start.sh' // runs start script that setups firewall, requests forwarding and starts claude with sandbox settings.
    ]
}

export function openTerminal(args: string[]): Promise<boolean>{
    return new Promise((resolve) => {
        const childProcess = spawn('powershell.exe', [
            '-NoLogo',
            '-NoProfile', // doesn't load profile so no aliases or funcs that could change behaviour.
            '-NonInteractive', // No interaction, just runs provided script
            '-WindowStyle', 'Hidden',
            '-Command', `$ErrorActionPreference = 'Stop'; $a = $env:CCD_DOCKER_ARGS | ConvertFrom-Json; $q = $a | ForEach-Object { '"' + $_ + '"' }; Start-Process -FilePath docker -ArgumentList $q`
        ], {
            env: { 
                ...process.env, // copies all current env vars. Powershell needs PATH to find docker
                CCD_DOCKER_ARGS: JSON.stringify(args),
            },
            stdio: 'ignore',
            windowsHide: true,
        });

        // when process has stopped
        childProcess.on('exit', (code) => resolve(code === 0));
        // When process cannot start at all
        childProcess.on('error', (code) => resolve(false));
    });
}