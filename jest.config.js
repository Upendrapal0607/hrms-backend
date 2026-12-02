module.exports = {
    moduleFileExtensions: ['js', 'json', 'ts'],
    rootDir: 'src',
    testRegex: '.*\\.(test|spec)\\.ts$',
    transform: {
        '^.+\\.ts$': 'ts-jest',
        '^.+\\.js$': '<rootDir>/../jest-esm-transform.js',
    },
    transformIgnorePatterns: [
        'node_modules/(?!(pdfkit|fontkit|linebreak|png-js|@noble|fflate|restructure|unicode-trie|unicode-properties|brotli|dfa|clone)/)',
    ],
    moduleNameMapper: {
        '^@/(.*)$': '<rootDir>/$1',
    },
    testEnvironment: 'node',
};
