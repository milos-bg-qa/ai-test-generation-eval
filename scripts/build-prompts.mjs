// Builds tasks/<task>/prompt.txt: the exact text to paste into the AI tool.
// It takes the prompt from tasks/<task>/prompt.md and replaces every
// <<paste some/file>> placeholder with that file's contents.
//
//   npm run prompts
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';

const fenceLanguage = { '.html': 'html', '.ts': 'ts', '.js': 'js', '.log': 'text' };

for (const task of readdirSync('tasks').sort()) {
  const promptPath = path.join('tasks', task, 'prompt.md');
  if (!existsSync(promptPath)) continue;

  // The prompt is the ```text block in prompt.md.
  const match = readFileSync(promptPath, 'utf8').match(/```text\n([\s\S]*?)\n```/);
  if (!match) {
    console.error(`No \`\`\`text block in ${promptPath}`);
    process.exit(1);
  }

  const filled = match[1].replace(/<<paste ([^>]+)>>/g, (_, file) => {
    const content = readFileSync(file.trim(), 'utf8').trimEnd();
    const lang = fenceLanguage[path.extname(file.trim())];
    // Code and logs go in a fenced block; the Markdown spec is pasted as plain text.
    return lang ? '```' + lang + '\n' + content + '\n```' : content;
  });

  const out = path.join('tasks', task, 'prompt.txt');
  writeFileSync(out, filled + '\n');
  console.log(`Wrote ${out}`);
}
