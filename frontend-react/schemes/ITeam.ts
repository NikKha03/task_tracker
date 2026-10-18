export interface ITeam {
    id: number;
    username: string;
    roles: IRole[];
}

interface IRole {
    id: number;
    name: roleEnum;
}

enum roleEnum {
    ADMIN = 'ADMIN',
    CREATOR = 'CREATOR',
    MEMBER = 'MEMBER',
}
