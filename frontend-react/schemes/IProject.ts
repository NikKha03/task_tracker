import { ITab } from './ITab';
import { ITeam } from './ITeam';

export interface IProject {
    projectId: number;
    name: string;
    projectType: projectTypeEnum;
    tabs: ITab[];
    team: ITeam[];
}

export interface IUserProjects {
    myProjects: IProject[];
    otherProjects: IProject[];
}

enum projectTypeEnum {
    INDIVIDUAL_USER = 'INDIVIDUAL_USER',
    SEVERAL_USERS = 'SEVERAL_USERS',
}
