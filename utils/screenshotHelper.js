const fs = require('fs');
const path = require('path');

class ScreenshotHelper {
    constructor() {
        this.screenshotDir = path.join(__dirname, '../screenshots');
        this.ensureScreenshotDirExists();
    }

    ensureScreenshotDirExists() {
        if (!fs.existsSync(this.screenshotDir)) {
            fs.mkdirSync(this.screenshotDir, { recursive: true });
            console.log('📁 Carpeta de screenshots creada:', this.screenshotDir);
        }
    }

    async takeScreenshot(page, testName, status = 'unknown') {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filename = `screenshot-${status}-${testName}-${timestamp}.png`;
        const filepath = path.join(this.screenshotDir, filename);
        
        try {
            await page.screenshot({
                path: filepath,
                fullPage: true
            });
            
            return filepath;
        } catch (error) {
            console.error('❌ Error al tomar screenshot:', error.message);
            return null;
        }
    }

    // Método para capturar screenshot en caso de error
    async captureOnError(page, testName, error) {
        const screenshotPath = await this.takeScreenshot(page, testName, 'error');
        if (screenshotPath) {
            console.error(`❌ Prueba fallida: ${testName}`);
            console.error(`📸 Captura guardada en: ${screenshotPath}`);
        }
        if (error && error.message) {
            console.error(`💥 Error: ${error.message}`);
        }
    }

    // Método para capturar screenshot en caso de éxito
    async captureOnSuccess(page, testName) {
        const screenshotPath = await this.takeScreenshot(page, testName, 'success');
        if (screenshotPath) {
            console.log(`✅ Prueba exitosa: ${testName}`);
            console.log(`📸 Captura guardada en: ${screenshotPath}`);
        }
    }
}

module.exports = ScreenshotHelper;