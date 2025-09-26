/**
 * Utilidades de espera compatibles con todas las versiones de Puppeteer
 * Soluciona el error 'page.waitForTimeout is not a function'
 */

/**
 * Espera un tiempo determinado (compatible con todas las versiones)
 * @param {Object} page - Instancia de la página de Puppeteer
 * @param {number} ms - Milisegundos a esperar
 */
async function wait(page, ms) {
    // Intentar usar waitForTimeout si está disponible
    if (typeof page.waitForTimeout === 'function') {
        return await page.waitForTimeout(ms);
    } 
    // Fallback para versiones que no tienen waitForTimeout
    else {
        return await new Promise(resolve => setTimeout(resolve, ms));
    }
}

/**
 * Espera por un selector (compatible con todas las versiones)
 * @param {Object} page - Instancia de la página de Puppeteer
 * @param {string} selector - Selector CSS a esperar
 * @param {number} timeout - Timeout en milisegundos
 */
async function waitForSelector(page, selector, timeout = 5000) {
    try {
        // Intentar usar waitForSelector moderno
        if (typeof page.waitForSelector === 'function') {
            return await page.waitForSelector(selector, { timeout });
        }
        // Fallback para versiones muy antiguas
        else {
            return await new Promise((resolve, reject) => {
                const checkInterval = 100;
                const startTime = Date.now();
                
                const interval = setInterval(async () => {
                    if (Date.now() - startTime > timeout) {
                        clearInterval(interval);
                        reject(new Error(`Timeout waiting for selector: ${selector}`));
                    }
                    
                    try {
                        const element = await page.$(selector);
                        if (element) {
                            clearInterval(interval);
                            resolve(element);
                        }
                    } catch (error) {
                        // Continuar intentando
                    }
                }, checkInterval);
            });
        }
    } catch (error) {
        console.warn(`Selector ${selector} no encontrado después de ${timeout}ms`);
        return null;
    }
}

module.exports = {
    wait,
    waitForSelector
};