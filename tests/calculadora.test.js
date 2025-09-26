const { expect } = require('chai');
const puppeteer = require('puppeteer');
const ScreenshotHelper = require('../utils/screenshotHelper');
const { wait, waitForSelector } = require('../utils/waitUtils');

describe('Pruebas de la Calculadora Básica', function() {
    let browser;
    let page;
    let screenshotHelper;
    
    before(async function() {
        // Configurar el helper de capturas de pantalla
        screenshotHelper = new ScreenshotHelper();
        
        browser = await puppeteer.launch({
            headless: false,
            slowMo: 100,
            defaultViewport: null,
            args: ['--start-maximized']
        });
        page = await browser.newPage();
        await page.goto('https://testsheepnz.github.io/BasicCalculator.html');
        
        // Esperar a que la página cargue completamente
        await waitForSelector(page, '#number1Field', 10000);
    });

    after(async function() {
        if (browser) {
            await browser.close();
        }
    });

    beforeEach(async function() {
        // Limpiar campos antes de cada prueba
        try {
            await page.click('#clearButton');
            await wait(page, 1000);
        } catch (error) {
            console.warn('No se pudo limpiar campos:', error.message);
        }
    });

    afterEach(async function() {
        // Tomar captura después de cada prueba, independientemente del resultado
        const testName = this.currentTest.title.replace(/\s+/g, '-');
        if (this.currentTest.state === 'passed') {
            await screenshotHelper.captureOnSuccess(page, testName);
        } else if (this.currentTest.state === 'failed') {
            await screenshotHelper.captureOnError(page, testName, this.currentTest.err);
        }
    });

    // Función helper para realizar operaciones con espera
    async function performOperation(num1, num2, operationIndex) {
        // Limpiar campos primero
        try {
            await page.click('#clearButton');
            await wait(page, 1000);
        } catch (error) {
            console.warn('No se pudo limpiar campos:', error.message);
        }
        
        // Ingresar valores
        if (num1 !== undefined && num1 !== null) {
            await page.type('#number1Field', num1.toString());
        }
        
        if (num2 !== undefined && num2 !== null) {
            await page.type('#number2Field', num2.toString());
        }
        
        // Seleccionar operación
        await page.select('#selectOperationDropdown', operationIndex.toString());
        
        // Hacer clic en calcular
        await page.click('#calculateButton');
        
        // Esperar 5 segundos para que la operación se complete
        console.log(`⏳ Esperando 5 segundos para que la operación se complete...`);
        await wait(page, 5000);
        
        // Obtener resultado
        try {
            return await page.$eval('#numberAnswerField', el => el.value);
        } catch (error) {
            console.error('Error al obtener resultado:', error.message);
            return '';
        }
    }

    // Tus pruebas aquí (sin cambios)
    // TC01: Suma de números positivos
    it('debería sumar correctamente dos números positivos', async function() {
        this.timeout(15000);
        
        const result = await performOperation(10, 5, 0); // Add
        
        expect(result).to.equal('15');
    });

    // Resto de pruebas...
});