import { AssignableEntity } from './assignable.entity.js';
/**
 * UserStory entity implementation
 */
export class UserStory extends AssignableEntity {
    feature;
    tasks;
    bugs;
    constructor(baseData, assignableData, storyData) {
        super(baseData, assignableData);
        this.feature = storyData.Feature;
        this.tasks = storyData.Tasks || [];
        this.bugs = storyData.Bugs || [];
    }
    /**
     * Convert entity to API format
     */
    toApiFormat() {
        return {
            ...super.toApiFormat(),
            Feature: this.feature,
            Tasks: this.tasks,
            Bugs: this.bugs
        };
    }
    /**
     * Check if story has any blocking bugs
     */
    hasBlockingBugs() {
        return this.bugs.length > 0;
    }
    /**
     * Get total task effort
     */
    getTasksEffort() {
        // Note: This would require fetching full task data
        // Currently just returns count as placeholder
        return this.tasks.length;
    }
    /**
     * Check if story is ready for development
     * (has feature assigned and no blocking bugs)
     */
    isReadyForDev() {
        return !!this.feature && !this.hasBlockingBugs();
    }
    /**
     * Add a task reference
     */
    addTask(task) {
        this.tasks.push(task);
    }
    /**
     * Add a bug reference
     */
    addBug(bug) {
        this.bugs.push(bug);
    }
    /**
     * Remove a task reference
     */
    removeTask(taskId) {
        this.tasks = this.tasks.filter(t => t.Id !== taskId);
    }
    /**
     * Remove a bug reference
     */
    removeBug(bugId) {
        this.bugs = this.bugs.filter(b => b.Id !== bugId);
    }
}
