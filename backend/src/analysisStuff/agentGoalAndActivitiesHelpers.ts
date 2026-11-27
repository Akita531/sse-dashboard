import type { Activity } from "./activity.ts";

export function combineAgentGoalAndActivities(goal: string, activities: Activity[]): string{
    return [goal, ...activities.map(x => x.value)].join('\n');
}