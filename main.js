const puppeteer = require('puppeteer');
const ScreenshotHelper = require('./utils/screenshotHelper');
const { wait, waitForSelector } = require('./utils/waitUtils');

async function testCalculadora() {
    const screenshotHelper = new ScreenshotHelper();
    let browser;

    try {
        browser = await puppeteer.launch({
            headless: false,
            slowMo: 100,
            defaultViewport: null,
            args: ['--start-maximized']
        });

        const page = await browser.newPage();
        
        console.log('Navegando a la calculadora...');
        await page.goto('https://testsheepnz.github.io/BasicCalculator.html');
        
        // Esperar a que la página cargue completamente
        await waitForSelector(page, '#number1Field', 10000);
        
        // Capturar pantalla inicial
        await screenshotHelper.takeScreenshot(page, 'pagina-inicial', 'info');
        console.log('📸 Captura de página inicial guardada');
        
        console.log('Realizando pruebas...');
        
        // Función helper para limpiar todos los campos
        async function limpiarCampos() {
            // Usar evaluate para limpiar directamente los campos via JavaScript
            await page.evaluate(() => {
                document.getElementById('number1Field').value = '';
                document.getElementById('number2Field').value = '';
                document.getElementById('numberAnswerField').value = '';
            });
            
            // También intentar usar el botón clear por si acaso
            try {
                await page.click('#clearButton');
            } catch (error) {
                console.log('Botón clear no disponible o no funciona');
            }
            
            await wait(page, 1000);
        }

        // Función helper para realizar operaciones con espera
        async function performOperation(num1, num2, operationIndex, operationName) {
            // Limpiar campos antes de cada operación
            await limpiarCampos();
            
            // Ingresar valores
            if (num1 !== undefined && num1 !== null && num1 !== '') {
                await page.type('#number1Field', num1.toString());
            }
            
            if (num2 !== undefined && num2 !== null && num2 !== '') {
                await page.type('#number2Field', num2.toString());
            }
            
            // Seleccionar operación
            await page.select('#selectOperationDropdown', operationIndex.toString());
            
            // Capturar antes del cálculo
            await screenshotHelper.takeScreenshot(page, `antes-${operationName}`, 'info');
            
            // Hacer clic en calcular
            await page.click('#calculateButton');
            
            // Esperar 5 segundos para que la operación se complete
            console.log(`⏳ Esperando 5 segundos para ${operationName}...`);
            await wait(page, 5000);
            
            // Capturar después del cálculo
            await screenshotHelper.takeScreenshot(page, `despues-${operationName}`, 'info');
            
            // Obtener resultado
            try {
                const result = await page.$eval('#numberAnswerField', el => el.value);
                console.log(`🔢 Resultado de ${operationName}: ${result}`);
                return result;
            } catch (error) {
                console.error(`Error al obtener resultado de ${operationName}:`, error.message);
                return 'ERROR';
            }
        }

        // Definir todas las pruebas a ejecutar
        const pruebas = [
            { 
                nombre: 'Suma de 10 + 5', 
                ejecutar: () => performOperation(10, 5, 0, 'suma'),
                valorEsperado: '15'
            },
            { 
                nombre: 'Resta de 20 - 7', 
                ejecutar: () => performOperation(20, 7, 1, 'resta'),
                valorEsperado: '13'
            },
            { 
                nombre: 'Multiplicación de 6 * 7', 
                ejecutar: () => performOperation(6, 7, 2, 'multiplicacion'),
                valorEsperado: '42'
            },
            { 
                nombre: 'División de 15 / 3', 
                ejecutar: () => performOperation(15, 3, 3, 'division'),
                valorEsperado: '5'
            },
            { 
                nombre: 'Concatenación de "Hola" + "Mundo"', 
                ejecutar: () => performOperation('Hola', 'Mundo', 4, 'concatenacion'),
                valorEsperado: 'HolaMundo'
            },
            { 
                nombre: 'División por cero', 
                ejecutar: () => performOperation(10, 0, 3, 'division-cero'),
                valorEsperado: ['0', 'Error', 'Infinity', 'NaN', '']
            },
            { 
                nombre: 'Números decimales 3.5 + 2.1', 
                ejecutar: () => performOperation(3.5, 2.1, 0, 'decimales'),
                valorEsperado: '5.6'
            },
            { 
                nombre: 'Números negativos -8 + 3', 
                ejecutar: () => performOperation(-8, 3, 0, 'negativos'),
                valorEsperado: '-5'
            },
            { 
                nombre: 'Campos vacíos', 
                ejecutar: () => performOperation('', '', 0, 'campos-vacios'),
                valorEsperado: ['']
            }
        ];

        // Ejecutar todas las pruebas
        let pruebasExitosas = 0;
        let pruebasTotales = pruebas.length;

        for (let i = 0; i < pruebas.length; i++) {
            const prueba = pruebas[i];
            console.log(`\n🔵 Ejecutando prueba ${i + 1}/${pruebasTotales}: ${prueba.nombre}`);
            
            try {
                const resultado = await prueba.ejecutar();
                
                // Verificar el resultado
                if (Array.isArray(prueba.valorEsperado)) {
                    // Para pruebas con múltiples resultados posibles
                    if (prueba.valorEsperado.includes(resultado)) {
                        console.log(`✅ Prueba exitosa: ${prueba.nombre}`);
                        pruebasExitosas++;
                    } else {
                        console.log(`❌ Prueba fallida: ${prueba.nombre}`);
                        console.log(`   Esperado: uno de [${prueba.valorEsperado.join(', ')}]`);
                        console.log(`   Obtenido: ${resultado}`);
                    }
                } else if (prueba.nombre.includes('decimales')) {
                    // Para decimales, comparamos con tolerancia
                    const resultadoNum = parseFloat(resultado);
                    const esperadoNum = parseFloat(prueba.valorEsperado);
                    
                    if (!isNaN(resultadoNum) && Math.abs(resultadoNum - esperadoNum) < 0.1) {
                        console.log(`✅ Prueba exitosa: ${prueba.nombre}`);
                        pruebasExitosas++;
                    } else {
                        console.log(`❌ Prueba fallida: ${prueba.nombre}`);
                        console.log(`   Esperado: ~${prueba.valorEsperado}`);
                        console.log(`   Obtenido: ${resultado}`);
                    }
                } else {
                    // Para pruebas normales
                    if (resultado === prueba.valorEsperado) {
                        console.log(`✅ Prueba exitosa: ${prueba.nombre}`);
                        pruebasExitosas++;
                    } else {
                        console.log(`❌ Prueba fallida: ${prueba.nombre}`);
                        console.log(`   Esperado: ${prueba.valorEsperado}`);
                        console.log(`   Obtenido: ${resultado}`);
                    }
                }
            } catch (error) {
                console.log(`❌ Error en prueba: ${prueba.nombre}`);
                console.log(`   Error: ${error.message}`);
            }
            
            // Pequeña pausa entre pruebas
            await wait(page, 1000);
        }

        // Mostrar resumen final
        console.log('\n📊 ========== RESUMEN DE PRUEBAS ==========');
        console.log(`✅ Pruebas exitosas: ${pruebasExitosas}/${pruebasTotales}`);
        console.log(`❌ Pruebas fallidas: ${pruebasTotales - pruebasExitosas}/${pruebasTotales}`);
        
        // Capturar screenshot final
        await screenshotHelper.takeScreenshot(page, 'resultado-final', 'info');
        
        if (pruebasExitosas === pruebasTotales) {
            console.log('\n🎉 ¡Todas las pruebas completadas exitosamente!');
        } else {
            console.log('\n⚠️  Algunas pruebas fallaron. Revisa los logs para más detalles.');
        }
        
    } catch (error) {
        console.error('❌ Error durante las pruebas:', error);
    } finally {
        if (browser) {
            await browser.close();
        }
        console.log('\n🏁 Ejecución finalizada');
        console.log('📁 Capturas guardadas en la carpeta screenshots/');
    }
}

// Ejecutar si es llamado directamente
if (require.main === module) {
    testCalculadora();
}

module.exports = testCalculadora;