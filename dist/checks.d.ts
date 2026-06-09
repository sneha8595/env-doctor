export interface RuntimeVersions {
    node: string;
    python: string;
    docker: string;
}
export interface EnvComparison {
    hasExample: boolean;
    hasEnv: boolean;
    missingVars: string[];
}
export interface PortStatus {
    port: number;
    inUse: boolean;
    serviceSuggestion: string;
}
export declare function checkRuntimeVersions(): RuntimeVersions;
export declare function compareEnvFiles(projectPath: string): EnvComparison;
export declare function checkPort(port: number): Promise<boolean>;
export declare function scanCommonPorts(): Promise<PortStatus[]>;
