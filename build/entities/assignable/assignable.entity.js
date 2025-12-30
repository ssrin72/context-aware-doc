import { GeneralEntity } from '../base/general.entity.js';
/**
 * Base class for assignable entities (UserStory, Bug, Task, Feature)
 */
export class AssignableEntity extends GeneralEntity {
    numericPriority;
    effort;
    effortCompleted;
    effortToDo;
    progress;
    timeSpent;
    timeRemain;
    lastStateChangeDate;
    plannedStartDate;
    plannedEndDate;
    initialEstimate;
    entityState;
    priority;
    project;
    owner;
    team;
    responsibleTeam;
    constructor(baseData, assignableData) {
        super(baseData);
        this.numericPriority = assignableData.NumericPriority;
        this.effort = assignableData.Effort;
        this.effortCompleted = assignableData.EffortCompleted;
        this.effortToDo = assignableData.EffortToDo;
        this.progress = assignableData.Progress;
        this.timeSpent = assignableData.TimeSpent;
        this.timeRemain = assignableData.TimeRemain;
        this.lastStateChangeDate = new Date(assignableData.LastStateChangeDate);
        this.plannedStartDate = assignableData.PlannedStartDate ? new Date(assignableData.PlannedStartDate) : undefined;
        this.plannedEndDate = assignableData.PlannedEndDate ? new Date(assignableData.PlannedEndDate) : undefined;
        this.initialEstimate = assignableData.InitialEstimate;
        this.entityState = assignableData.EntityState;
        this.priority = assignableData.Priority;
        this.project = {
            id: assignableData.Project.Id,
            name: assignableData.Project.Name,
            process: assignableData.Project.Process
        };
        this.owner = assignableData.Owner;
        this.team = assignableData.Team;
        this.responsibleTeam = assignableData.ResponsibleTeam;
    }
    /**
     * Convert entity to API format
     */
    toApiFormat() {
        return {
            ...super.toApiFormat(),
            NumericPriority: this.numericPriority,
            Effort: this.effort,
            EffortCompleted: this.effortCompleted,
            EffortToDo: this.effortToDo,
            Progress: this.progress,
            TimeSpent: this.timeSpent,
            TimeRemain: this.timeRemain,
            LastStateChangeDate: this.lastStateChangeDate.toISOString(),
            PlannedStartDate: this.plannedStartDate?.toISOString(),
            PlannedEndDate: this.plannedEndDate?.toISOString(),
            InitialEstimate: this.initialEstimate,
            EntityState: this.entityState,
            Priority: this.priority,
            Project: {
                Id: this.project.id,
                Name: this.project.name,
                Process: this.project.process
            },
            Owner: this.owner,
            Team: this.team,
            ResponsibleTeam: this.responsibleTeam
        };
    }
    /**
     * Check if entity is in a specific state
     */
    isInState(stateName) {
        return this.entityState.Name === stateName;
    }
    /**
     * Calculate remaining effort
     */
    getRemainingEffort() {
        return this.initialEstimate - this.effortCompleted;
    }
    /**
     * Check if entity is overdue
     */
    isOverdue() {
        if (!this.plannedEndDate)
            return false;
        return this.plannedEndDate < new Date();
    }
}
