const memoryRegex = /(?:remember|note|log|record|(?:add|save)\s+(?:the\s+)?(?:info|information|detail|note)s?)\s+(?:that|about)?\s*(.+)/i;

const inputs = [
    "add the info that my visa is valid from February 7th, 2026",
    "save info about my flight",
    "add information that I like spicy food",
    "log that I am here"
];

inputs.forEach(input => {
    console.log(`Input: "${input}"`);
    const memoryMatch = input.match(memoryRegex);
    
    if (memoryMatch) {
        console.log(`  -> Matched Memory: "${memoryMatch[1]}"`);
    } else {
        console.log("  -> No match");
    }
});
