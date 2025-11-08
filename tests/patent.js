const { chromium } = require('playwright');
const readline = require('readline');
// import { test } from '@playwright/test' // Import Playwright library

// Create CLI interface
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: true
});

function ask(question) {
    return new Promise((resolve) => rl.question(question, resolve));
}

// Function to handle the browser automation and data extraction
(async () => {

    // Launch the browser in incognito mode
    const browser = await chromium.launch({ headless: false, args: ['--incognito'] });
    const page = await browser.newPage();

    // Navigate to Pat-INFORMED website
    await page.goto('https://patinformed.wipo.int/');

    const input = await ask('Enter patent name:')


    await page.type('//input[@class="searchField"]', input, { delay: 200 });

    // Handle potential cookie consent popups
    try {
        const acceptButton = await page.locator('//button[contains(text(),"I have read and agree to the terms")]');
        if (acceptButton) {
            await acceptButton.click();
        }
    } catch (err) {
        console.log("No cookie consent popup found.");
    }

    // Wait for the results to load
    await page.locator('(//li[@class="medNum card titlePreview flex center-h"])[1]/div[@class="title cropper"]').click()

    await page.locator('(//table)[2]').waitFor({ state: 'visible' })

    const data = await page.locator('(//table)[3]').locator('tr,td').allInnerTexts();

    const getValue = (label) => data[data.indexOf(label) + 1];

    const publicationRaw = getValue('Publication date'); // '2017-07-07 (8 years ago)'
    const filingRaw = getValue('Filing date'); // "2007-06-26 (18 years ago)"
    const grantRaw = getValue('Grant date');  // "2013-03-20 (13 years ago)"

    // Split by space → take first part
    // const publicationDatestr = publicationRaw.split(' ')[0];
    const filingDatestr = filingRaw.split(' ')[0];  // "2007-06-26"
    const grantDatestr = grantRaw.split(' ')[0];

    // print the patent dates 
    // console.log('Publication Date:', publicationDatestr)
    console.log('Filing Date:', filingDatestr);
    console.log('Grant Date:', grantDatestr);

    const filingDate = new Date(filingDatestr);
    const grantDate = new Date(grantDatestr);

    // Calculate the difference between the any two dates in days.

    let years = grantDate.getFullYear() - filingDate.getFullYear()

    let mons = grantDate.getMonth() - filingDate.getMonth();

    let days = grantDate.getDate() - filingDate.getDate();

    if (days < 0) {
        mons--;

        let remainingmons = new Date(grantDate.getFullYear(), grantDate.getMonth(), 0).getDate();

        days += remainingmons;
    }

    if (mons < 0) {
        years--;
        mons += 12;
    }

    console.log(`Difference between filing date and grand date is ${years} years and ${mons} months and ${days} days`)

    await page.close()

})()


