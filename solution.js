const fs = require('fs').promises;
async function getDataFromFile(filePath) {
    try {const fileContent = await fs.readFile(filePath, 'utf8');
        return JSON.parse(fileContent);
    } catch (error) {
        console.error(`Error reading or parsing file ${filePath}:`, error);
        throw error;
    }
}
function parseIntBigInt(str, base) {
    const digits = '0123456789abcdefghijklmnopqrstuvwxyz';
    let result = 0n;
    const bigBase = BigInt(base);
    for (let i = 0; i < str.length; i++) {
        const char = str[i].toLowerCase();
        const digit = BigInt(digits.indexOf(char));
        if (digit === -1n || digit >= bigBase) {
            throw new Error(`Invalid digit '${str[i]}' for base ${base}`);
        }
        result = result * bigBase + digit;
    }
    return result;
}



function findConstantTerm(points, k) {
    let secret = 0n;
    const subset = points.slice(0, k);
    const n = subset.length;
    for (let i = 0; i < n; i++) {
        const p1 = subset[i];
        let term = p1.y;

        for (let j = 0; j < n; j++) {
            if (i !== j) {
                const p2 = subset[j];
                term = (term * -p2.x) / (p1.x - p2.x);
            }
        }
        secret += term;
    }
    return secret;}

async function main() {
    const files = ['testcase1.json', 'testcase2.json'];
    for (const filePath of files) {
        console.log(`--- Working on ${filePath} ---`);
        try {
            const rawData = await getDataFromFile(filePath);
            const k = rawData.keys.k;
            const { keys, ...pointsOnly } = rawData;
            
            const coordinates = Object.keys(pointsOnly).map(xKey => {
                const { value, base } = pointsOnly[xKey];
                return {
                    x: BigInt(xKey),
                    y: parseIntBigInt(value, parseInt(base))
                };
            });
            coordinates.sort((a, b) => (a.x > b.x) ? 1 : -1);
            const hiddenSecret = findConstantTerm(coordinates, k);
            console.log(`The decoded secret for ${filePath} is: ${hiddenSecret.toString()}`);
            console.log('');

        } catch (error) {
            console.error(`Failed to complete process for ${filePath}.`);
        }
    }
}
main();
