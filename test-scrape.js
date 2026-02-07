async function testScrape() {
    const url = "https://apartments.gaijinpot.com/en/rent/view/1309740?prefecture=JP-13&trainline=24006&station=2400605&order=index_ranking-desc&page=1&index=2";
    console.log("Testing URL:", url);
    
    try {
        const response = await fetch(url, {
            headers: { "User-Agent": "Mozilla/5.0 (compatible; NomadOS/1.0; +http://nomados.app)" }
        });
        
        console.log("Status:", response.status);
        const text = await response.text();
        console.log("Content Length:", text.length);
        if (text.length < 500) {
            console.log("Short content preview:", text);
        }
    } catch (e) {
        console.error("Fetch failed:", e);
    }
}

testScrape();
