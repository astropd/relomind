const interestRegex = /(?:interested in|interests? (?:is|are)|like|love|into)\s+([a-zA-Z0-9,\s]+)|(?:add)\s+([a-zA-Z0-9,\s]+)\s+to my interests/i;
const memoryRegex = /(?:remember|note|log|add info|save info|record)\s+(?:that|about)?\s*(.+)/i;

const inputs = [
    "add photography to my interests",
    "I am interested in skiing",
    "add the info that my visa is valid from February 7th, 2026",
    "log that I prefer window seats",
    "remember my flight is at 5pm"
];

inputs.forEach(input => {
    console.log(`Input: "${input}"`);
    const interestMatch = input.match(interestRegex);
    const memoryMatch = input.match(memoryRegex);
    
    if (interestMatch) {
        console.log(`  -> Matched Interest: "${interestMatch[1] || interestMatch[2]}"`);
    }
    if (memoryMatch) {
        console.log(`  -> Matched Memory: "${memoryMatch[1]}"`);
    }
    if (!interestMatch && !memoryMatch) {
        console.log("  -> No match");
    }
});
