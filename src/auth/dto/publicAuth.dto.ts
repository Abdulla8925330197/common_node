export type loginInputDto = {
    username: string;
    password: string;
}

export type loginResultDto = {
    status: boolean;
    message: string;
    token?: string;
    profileData?: Object;
}

export type loginResultInControllerDto = {
    status: number;
    message: string;
    token?: string;
    profileData?: Object;
}

