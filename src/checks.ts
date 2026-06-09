import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import net from 'net';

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

export function checkRuntimeVersions(): RuntimeVersions {
  const result: RuntimeVersions = {
    node: 'Not Installed',
    python: 'Not Installed',
    docker: 'Not Installed'
  };

  // Node
  try {
    result.node = execSync('node -v', { encoding: 'utf8' }).trim();
  } catch {}

  // Python
  try {
    result.python = execSync('python3 --version || python --version', { encoding: 'utf8' }).trim();
  } catch {}

  // Docker
  try {
    result.docker = execSync('docker --version', { encoding: 'utf8' }).trim();
  } catch {}

  return result;
}

export function compareEnvFiles(projectPath: string): EnvComparison {
  const examplePath = path.join(projectPath, '.env.example');
  const envPath = path.join(projectPath, '.env');

  const hasExample = fs.existsSync(examplePath);
  const hasEnv = fs.existsSync(envPath);

  if (!hasExample) {
    return { hasExample, hasEnv, missingVars: [] };
  }

  const exampleKeys = parseEnvKeys(examplePath);
  const envKeys = hasEnv ? parseEnvKeys(envPath) : [];

  const missingVars = exampleKeys.filter(k => !envKeys.includes(k));

  return {
    hasExample,
    hasEnv,
    missingVars
  };
}

function parseEnvKeys(filePath: string): string[] {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const keys: string[] = [];
    content.split('\n').forEach(line => {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
        const key = trimmed.split('=')[0].trim();
        if (key) keys.push(key);
      }
    });
    return keys;
  } catch {
    return [];
  }
}

// Fast TCP Port Scanner using native net module
export function checkPort(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const server = net.createServer();
    
    server.once('error', (err: any) => {
      if (err.code === 'EADDRINUSE') {
        resolve(true); // Port is in use
      } else {
        resolve(false);
      }
    });

    server.once('listening', () => {
      server.close(() => {
        resolve(false); // Port is free
      });
    });

    server.listen(port, '127.0.0.1');
  });
}

export async function scanCommonPorts(): Promise<PortStatus[]> {
  const commonPorts = [
    { port: 3000, service: 'React / Next.js / Express' },
    { port: 5000, service: 'Flask / Python web' },
    { port: 5173, service: 'Vite dev server' },
    { port: 8000, service: 'Django / FastAPI / PHP' },
    { port: 8080, service: 'Java Spring / Web Server' },
    { port: 27017, service: 'MongoDB' },
    { port: 5432, service: 'PostgreSQL' },
    { port: 3306, service: 'MySQL' },
    { port: 6379, service: 'Redis' }
  ];

  const results: PortStatus[] = [];
  for (const item of commonPorts) {
    const inUse = await checkPort(item.port);
    results.push({
      port: item.port,
      inUse,
      serviceSuggestion: item.service
    });
  }

  return results;
}
