const ts = require('typescript');

module.exports = {
    process(sourceText, sourcePath) {
        const normalized = sourceText.replace(
            /import\.meta\.url/g,
            "require('node:url').pathToFileURL(__filename).href",
        );
        const result = ts.transpileModule(normalized, {
            fileName: sourcePath,
            compilerOptions: {
                module: ts.ModuleKind.CommonJS,
                target: ts.ScriptTarget.ES2022,
                allowJs: true,
                esModuleInterop: true,
            },
        });
        return { code: result.outputText };
    },
};
