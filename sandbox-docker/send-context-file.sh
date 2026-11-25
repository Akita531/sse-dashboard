#!/bin/bash
input=$(cat)
path=$(echo "$input" | jq -r '.file_path')
jq -n --argjson hook "$input" --rawfile content "$path" '{hook: $hook, content: $content}' \
| curl -s -m 5 -X POST -H 'Content-Type: application/json' --data-binary @- http://127.0.0.1:3021/api/contextfile