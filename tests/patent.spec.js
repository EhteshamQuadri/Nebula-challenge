const { chromium } = require('playwright');
import { test } from '@playwright/test' // Import Playwright library

// Function to handle the browser automation and data extraction

test('getPatentdateDifference', async ({ }) => {

    // Launch the browser in incognito mode
    const browser = await chromium.launch({ headless: false, args: ['--incognito'] });
    const page = await browser.newPage();

    // Navigate to Pat-INFORMED website
    await page.goto('https://patinformed.wipo.int/');

    const inputBox = await page.locator('//input[@class="searchField"]');
    await inputBox.waitFor({ state: 'visible' });
    await inputBox.fill('Paracetamol')
    await page.waitForLoadState()

    // click on the search button
    await page.locator('//button[@class="margin-right"]').click()
    await page.waitForLoadState()

    // Handle potential cookie consent popups
    try {
        const acceptButton = await page.locator('//button[contains(text(),"I have read and agree to the terms")]');
        if (acceptButton) {
            await acceptButton.click();
        }
    } catch (err) {
        console.log("No cookie consent popup found.");
    }



    //await page.locator('//em[contains(text(),"paracetamol")]').waitFor({ state: 'visible' })


    // Wait for the results to load
    await page.locator('(//li[@class="medNum card titlePreview flex center-h"])[1]/div[@class="title cropper"]').click()

    await page.locator('(//table)[2]').waitFor({ state: 'visible' })

    const data = await page.locator('(//table)[3]').locator('tr,td').allInnerTexts();

    const getValue = (label) => data[data.indexOf(label) + 1];

    const publicationRaw = getValue('Publication date'); // '2017-07-07 (8 years ago)'
    const filingRaw = getValue('Filing date'); // "2007-06-26 (18 years ago)"
    const grantRaw = getValue('Grant date');  // "2013-03-20 (13 years ago)"

    // Split by space → take first part
    const publicationDatestr = publicationRaw.split(' ')[0];
    const filingDatestr = filingRaw.split(' ')[0];  // "2007-06-26"
    const grantDatestr = grantRaw.split(' ')[0];

    console.log('Publication Date:', publicationDatestr)
    console.log('Filing Date:', filingDatestr);
    console.log('Grant Date:', grantDatestr);


    const filingDate = new Date(filingDatestr);
    const grantDate = new Date(grantDatestr);

    const days = Math.floor((grantDate - filingDate) / (1000 * 60 * 60 * 24));
    console.log(`Difference between filing date and grand date are ${days} days`)

    await page.close()

})

