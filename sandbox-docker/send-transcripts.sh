#!/bin/bash
input=$(cat)
main_path=$(echo "$input" | jq -r '.transcript_path')
[ -f "$main_path" ] || exit 0

sub_dir="${main_path%.jsonl}/subagents"
subagents='[]'

if [ -d "$sub_dir" ]; then
    for file in "$sub_dir"/agent-*.jsonl; do
        [ -f "$file" ] || continue
        agent_id=$(basename "$file" .jsonl)
        agent_id=${agent_id#agent-}
        meta_file="${file%.jsonl}.meta.json"
        meta='null'
        [ -f "$meta_file" ] && meta=$(cat "$meta_file")

        subagents=$(jq --arg agentId "$agent_id" --argjson meta "$meta" --rawfile content "$file" \
        '. + [{agentId: $agentId, meta: $meta, content: $content}]' <<< "$subagents")
    done
fi
jq -n --argjson hook "$input" --rawfile main "$main_path" --slurpfile subagents <(echo "$subagents") \
'{hook: $hook, main: $main, subagents: $subagents[0]}' \
| curl -s -m 20 -X POST -H 'Content-Type: application/json' --data-binary @- http://127.0.0.1:3021/api/transcripts