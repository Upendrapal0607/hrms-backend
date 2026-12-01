export interface PublicUserDto {
    id: string;
    email: string;
    employeeCode: string | null;
    fullName: string;
    department: string | null;
    designation: string | null;
    loginRole: string;
    isManager: boolean;
    isHiringManager: boolean;
    hasEmployeeProfile: boolean;
    defaultRoute: string;
}

export interface AuthTokenResponse {
    user: PublicUserDto;
    accessToken: string;
    refreshToken: string;
}
