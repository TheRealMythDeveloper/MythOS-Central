const username ="TheRealMythDeveloper"
const token = process.env.MYTHOS_SCANNER;
if(!token) {
    throw new Error("Missing Secret!")
}
async function githubFetch(url) {
    const response = await fetch(url, {
        headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28"
        }
    });
    if (!response.ok) {
        throw new Error(`Github Returned ${response.status}: ${url}`);
    }
    return response.json();
}

/* hehe tutorial help */
function parsePost(raw) {
    const parts = raw.split(/^---\s*$/m);
    if (parts.length <3) return null;
    const metadata = {};
    parts[1].split("\n").forEach(line => {
        const match = line.match(/^([a-zA-Z]+):\s*(.*)$/);
    if (match) {
        metadata[match[1]] = match[2].trim().replace(/^["']|["']$/g, "");
     }
});
    return{ 
        title: metadata.title || "Untitled",
        date: metadata.date ||"",
        group: metadata.group || "Uncategorized",
        preview: metadata.preview || "",
        content: parts.slice(2).join("---").trim()};}
async function loadRepoPosts(){
const repositories =[];
let page = 1;
while (true) {
    const batch = await githubFetch(
          `https://api.github.com/users/${username}/repos?type=owner&per_page=100&page=${page}`
     );
    repositories.push(...batch);
    if (batch.length < 100) break;
    page++;
}
const importedPosts =[];
for (const repo of repositories){
if (repo.fork) continue;
const tree = await githubFetch(
    `https://api.github.com/repos/${username}/${repo.name}/git/trees/${encodeURIComponent(repo.default_branch)}?recursive=1`
);    
if (!tree.tree) continue;
    const files = tree.tree.filter(file =>
        file.type === "blob" &&
        file.path.toLowerCase().endsWith(".mythpost")
    );
    console.log(`${repo.name}: found ${files.length} mythpost files`);
    for (const file of files){
        const rawURL = `https://raw.githubusercontent.com/${username}/${repo.name}/${encodeURIComponent(repo.default_branch)}/${file.path.split("/").map(encodeURIComponent).join("/")}`;
        const response = await fetch(rawURL);
        if (!response.ok) continue;
        const raw = await response.text();
        const post = parsePost(raw);
        if (post){
            importedPosts.push(post);
            console.log(`Loaded: ${post.title}`);
    }
    }

    }

    importedPosts.sort((a, b) => {
        return new Date(b.date) - new Date(a.date);
    });

    return importedPosts;
}
loadRepoPosts().then(posts => {
    const fs = require("fs");
    fs.writeFileSync(
        "repo-posts.json",
        JSON.stringify(posts, null, 2)
    );

console.log(`Found ${posts.length} repository posts.`);
}); 