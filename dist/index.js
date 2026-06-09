#!/usr/bin/env node
import { Command } from 'commander';
import chalk from 'chalk';
import boxen from 'boxen';
import { checkRuntimeVersions, compareEnvFiles, scanCommonPorts } from './checks.js';
const program = new Command();
program
    .name('env-doctor')
    .description('Diagnoses local dev environment problems (runtimes, ports, env files).')
    .version('1.0.0')
    .argument('[project-path]', 'Path to the project to diagnose', '.')
    .action(async (projectPath) => {
    console.log(chalk.cyan('Starting Env Doctor diagnostic suite...\n'));
    // 1. Runtimes
    const runtimes = checkRuntimeVersions();
    // 2. Env Configs
    const envStatus = compareEnvFiles(projectPath);
    // 3. Port scans
    const ports = await scanCommonPorts();
    // Format output
    let reportText = '';
    reportText += chalk.bold('💻 RUNTIMES STATUS\n');
    reportText += `  Node.js: ${runtimes.node !== 'Not Installed' ? chalk.green(runtimes.node) : chalk.red('❌ Not Found')}\n`;
    reportText += `  Python:  ${runtimes.python !== 'Not Installed' ? chalk.green(runtimes.python) : chalk.yellow('⚠️ Not Found')}\n`;
    reportText += `  Docker:  ${runtimes.docker !== 'Not Installed' ? chalk.green(runtimes.docker) : chalk.yellow('⚠️ Not Found')}\n\n`;
    reportText += chalk.bold('🔑 CONFIGURATION (.env)\n');
    if (!envStatus.hasExample) {
        reportText += `  ${chalk.gray('No .env.example found in this project. Skipping comparison.')}\n\n`;
    }
    else {
        if (!envStatus.hasEnv) {
            reportText += `  ${chalk.red('❌ Missing .env file!')} (Created from .env.example)\n\n`;
        }
        else if (envStatus.missingVars.length > 0) {
            reportText += `  ${chalk.yellow('⚠️ Out of sync!')} Missing ${envStatus.missingVars.length} variables:\n`;
            envStatus.missingVars.forEach(v => {
                reportText += `    - ${chalk.yellow(v)}\n`;
            });
            reportText += '\n';
        }
        else {
            reportText += `  ${chalk.green('✅ Environment file is synced & complete.')}\n\n`;
        }
    }
    reportText += chalk.bold('🔌 COMMONLY USED PORTS\n');
    const occupiedPorts = ports.filter(p => p.inUse);
    if (occupiedPorts.length === 0) {
        reportText += `  ${chalk.green('✅ All development ports are open and available.')}\n`;
    }
    else {
        reportText += `  ${chalk.yellow('⚠️ Occupied Ports (Service Conflict Risk):')}\n`;
        occupiedPorts.forEach(p => {
            reportText += `    - Port ${chalk.bold.red(p.port)} is active (${chalk.gray(p.serviceSuggestion)})\n`;
        });
    }
    // Print Boxed Report
    console.log(boxen(reportText, {
        title: 'ENV DOCTOR DIAGNOSIS',
        titleAlignment: 'center',
        padding: 1,
        margin: 1,
        borderColor: 'cyan',
        borderStyle: 'double'
    }));
    // Summary advice
    if (envStatus.hasExample && !envStatus.hasEnv) {
        console.log(chalk.red('🩺 Doctor\'s Prescription: Copy .env.example to .env and fill in required secrets.'));
    }
    else if (envStatus.missingVars.length > 0) {
        console.log(chalk.yellow('🩺 Doctor\'s Prescription: Sync missing variables into your local .env file.'));
    }
    else if (occupiedPorts.length > 0) {
        console.log(chalk.yellow('🩺 Doctor\'s Prescription: Close processes running on occupied ports if you experience server start conflicts.'));
    }
    else {
        console.log(chalk.green('🩺 Doctor\'s Prescription: Everything looks healthy! You are ready to develop.'));
    }
});
program.parse(process.argv);
