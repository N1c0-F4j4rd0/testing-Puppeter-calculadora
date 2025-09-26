const fs = require('fs');
const path = require('path');

function cleanScreenshots() {
    const screenshotsDir = path.join(__dirname, '../screenshots');
    
    if (fs.existsSync(screenshotsDir)) {
        console.log('🧹 Limpiando carpeta de screenshots...');
        const files = fs.readdirSync(screenshotsDir);
        
        if (files.length === 0) {
            console.log('✅ La carpeta de screenshots ya está vacía');
            return;
        }
        
        let deletedCount = 0;
        files.forEach(file => {
            try {
                fs.unlinkSync(path.join(screenshotsDir, file));
                deletedCount++;
            } catch (error) {
                console.warn(`⚠️ No se pudo eliminar: ${file}`, error.message);
            }
        });
        
        console.log(`✅ ${deletedCount} archivos eliminados de la carpeta screenshots`);
    } else {
        console.log('📁 La carpeta de screenshots no existe, se creará automáticamente');
        fs.mkdirSync(screenshotsDir, { recursive: true });
    }
}

// Ejecutar si es llamado directamente
if (require.main === module) {
    cleanScreenshots();
}

module.exports = cleanScreenshots;