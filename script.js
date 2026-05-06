const fs = require('fs');
const file = 'resources/js/pages/admin/AdminPage.tsx';
let content = fs.readFileSync(file, 'utf8');

content = content.replace(/#E64A8D/g, '#0EA5E9');
content = content.replace(/#FFF0F6/g, '#F0F9FF');
content = content.replace(/#D43D7B/g, '#0284C7');
content = content.replace(/#FFB7D6/g, '#7DD3FC');
content = content.replace(/pink-50/g, 'sky-50');
content = content.replace(/pink-100/g, 'sky-100');
content = content.replace(/pink-200/g, 'sky-200');
content = content.replace(/pink-600/g, 'sky-600');

fs.writeFileSync(file, content);
console.log('Colors replaced.');
