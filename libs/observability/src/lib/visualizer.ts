import chalk from 'chalk';
import figlet from 'figlet';
import ora, { Ora } from 'ora';
import gradient from 'gradient-string';

export class Visualizer {
    private spinner: Ora | null = null;
    private magnumGradient = gradient(['#00c6ff', '#0072ff', '#00c6ff']);
    private readyGradient = gradient(['#42f5a4', '#2bd9fe']);
    private lastMessage = '';

    constructor(private serviceName: string) { }

    private rawLog(message: string) {
        process.stdout.write(message + '\n');
    }

    async showBanner() {
        const wasSilent = (global as any).LOGGER_SILENT;
        (global as any).LOGGER_SILENT = false;

        await new Promise(resolve => setTimeout(resolve, 400));

        process.stdout.write('\x1B[2J\x1B[3J\x1B[H');

        const bannerText = figlet.textSync('MAGNUM', { font: 'Slant', horizontalLayout: 'fitted' });
        this.rawLog('\n' + this.magnumGradient.multiline(bannerText));

        this.rawLog(`  ${chalk.white.bold('SYSTEM NODE')} ${chalk.cyan('➜')} ${chalk.white.bgBlue.bold(' ' + this.serviceName.toUpperCase() + ' ')}`);
        this.rawLog(chalk.gray('  ' + '―'.repeat(60)) + '\n');

        (global as any).LOGGER_SILENT = wasSilent;
    }

    startStep(message: string) {
        if (this.spinner) {
            this.stepSuccess();
        }
        this.lastMessage = message;
        this.spinner = ora({
            text: chalk.white(message),
            prefixText: '  ',
            color: 'cyan',
            spinner: 'dots',
            stream: process.stdout
        }).start();
    }

    stepSuccess(message?: string) {
        if (this.spinner) {
            const finalMsg = message || this.lastMessage;
            this.spinner.stopAndPersist({
                symbol: chalk.green('   ✔'),
                text: chalk.green(finalMsg)
            });
            this.spinner = null;
        }
    }

    stepError(message: string) {
        if (this.spinner) {
            this.spinner.stopAndPersist({
                symbol: chalk.red('   ✖'),
                text: chalk.red(message)
            });
            this.spinner = null;
        }
    }

    setLive(port?: number | string) {
        if (this.spinner) {
            this.stepSuccess();
        }

        this.rawLog('\n  ' + chalk.gray('―'.repeat(60)));

        const liveText = figlet.textSync('ONLINE', { font: 'Slant' });
        this.rawLog(this.readyGradient.multiline(liveText));

        const isWorker = !port || port === '0' || port === 0;

        if (isWorker) {
            this.rawLog(
                `  ${chalk.bgMagenta.black.bold(' WORKER ACTIVE ')} ${chalk.white.bold(`Magnum Platform [${this.serviceName.toUpperCase()}]`)}\n`
            );
            this.rawLog(
                `  ${chalk.magenta('⚙')}  ${chalk.white.bold('MODE:        ')} ${chalk.cyan('Background Processor')}\n` +
                `  ${chalk.magenta('🛡')}  ${chalk.white.bold('STATUS:      ')} ${chalk.green('Health Monitoring Active')}`
            );
        } else {
            this.rawLog(
                `  ${chalk.bgGreen.black.bold(' NODE READY ')} ${chalk.white.bold(`Magnum Platform [${this.serviceName.toUpperCase()}]`)}\n`
            );
            this.rawLog(
                `  ${chalk.green('🚀')}  ${chalk.white.bold('LOCAL URL:  ')} ${chalk.underline.cyan(`http://localhost:${port}`)}\n` +
                `  ${chalk.green('🌍')}  ${chalk.white.bold('NETWORK URL:')} ${chalk.gray(`http://127.0.0.1:${port}`)}`
            );
        }

        this.rawLog('\n  ' + chalk.gray('―'.repeat(60)) + '\n');
        process.stdout.write('\x1B[?25h');
    }
}
