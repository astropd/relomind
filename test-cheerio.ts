import * as cheerio from "cheerio";
try {
    const html = "<html><body><h1>Hello</h1></body></html>";
    const $ = cheerio.load(html);
    console.log($('h1').text());
} catch (e) {
    console.error(e);
}
