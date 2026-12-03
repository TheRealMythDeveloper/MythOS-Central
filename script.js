  const articles = document.getElementById("articles");
  const posts = Array.from(document.querySelectorAll(".post"));
  const blogFeed = document.getElementById("blogFeed");
  const articleVeiw = document.getElementById("articleVeiw");
  const fullArticle = document.getElementById("fullArticle");
  const backButton = document.getElementById("backButton");
  const searchInput = document.getElementById("searchInput");
  const noResults = document.getElementById("noResults");
  posts.sort((a,b) => {
    return new Date(b.dataset.date) - new Date(a.dataset.date);

  });
  posts.forEach(post => articles.appendChild(post));
  
  posts.forEach(post => { 
    post.addEventListener("click", () => {
        const title = post.querySelector("h2").textContent;
        const date = post.querySelector(".post-date").textContent;
        const catagory = post.dataset.catagory;  
        const content = post.querySelector(".post-content").innerHTML;
  fullArticle.innerHTML = `
    <div class="article-meta">
        <span class="post-date">${date}</span>
        <span class="post-catagory">${catagory}</span>
    </div>
    <h1>${title}</h1>
    ${content}
`;
        blogFeed.classList.add("hidden");
        document.querySelector(".intro").classList.add("hidden");
        articleVeiw.classList.remove("hidden");
        window.scrollTo(0,0);
    });
  });
  backButton.addEventListener("click", () => {
    articleVeiw.classList.add("hidden");
    blogFeed.classList.remove("hidden");
    document.querySelector(".intro").classList.remove("hidden");
    window.scrollTo(0,0);
  });
  searchInput.addEventListener("input", () => {
    const query = searchInput.value.toLowerCase().trim(); 
    let visibleCount = 0;
    posts.forEach(post => {
        const matches = post.textContent.toLowerCase().includes(query);
        post.classList.toggle("hidden", !matches);
    if (matches) visibleCount++;

    });
    noResults.classList.toggle("hidden", visibleCount !== 0); 
  });
     

  /*how to search though a class in boolean form? No clue. Is it possible? no clue.. but I can try!*/
  
  const navbar = document.getElementById("nav-icon"); 
  navbar.addEventListener("click", openNav);  
  const closeNav = document.getElementById("nav-close");
closeNav.addEventListener("click", () => {
    document.getElementById("Nav").classList.add("hidden");
});
function openNav() {
    const nav = document.getElementById("Nav");
    nav.classList.toggle("hidden");
}
  function displayRepositoryPosts(importedPosts) {
    const repoPostList = document.getElementById("repoPostList");
    repoPostList.innerHTML = "";

    const groups = {};

    importedPosts.forEach(post => {
        if (!groups[post.group]) {
            groups[post.group] = [];
        }

        groups[post.group].push(post);
    });
    Object.keys(groups).sort().forEach(groupName =>{
        const folder = document.createElement("details");
        folder.className = "repo-folder";
        const heading =document.createElement("summary");
        heading.textContent = groupName;
        const folderPosts = document.createElement("div");
        folderPosts.className = "repo-folder-posts";
        groups[groupName].sort((a, b) => {
            return new Date(b.date) - new Date(a.date);   
        });  
        groups[groupName].forEach(post => { 
            const button = document.createElement("button"); 
            button.className = "repo-post-link";
            button.textContent =post.title;
            button.addEventListener("click", () => {
                fullArticle.innerHTML= `
                    <div class="article-meta">
                        <span class="post-date">${post.date || "Undated"}</span>
                        <span class="post-catagory">${post.group}</span>
                    </div>
                    <h1>${post.title}</h1>
                    <p>${post.preview}</p>
                    ${post.content}
                `;
                blogFeed.classList.add("hidden");
                document.querySelector(".intro").classList.add("hidden");
                articleVeiw.classList.remove("hidden");
                document.getElementById("Nav").classList.add("hidden");
                window.scrollTo(0, 0);
            });
            folderPosts.appendChild(button);
        });
        folder.appendChild(heading);
        folder.appendChild(folderPosts);
        repoPostList.appendChild(folder);
    });
    if (importedPosts.length === 0) {
        repoPostList.textContent = "No repository posts found.";
    }
}
async function loadRepoPosts() {
  const repoPostList = document.getElementById("repoPostList");
repoPostList.textContent = "Loading Repo posts..";
  try {
    const response = await fetch(
        "https://raw.githubusercontent.com/TheRealMythDeveloper/MythOS-Central/main/repo-posts.json"

    );
    if (!response.ok){
      throw new Error("couldnt retrieve repositiory posts");
    }
    const importedPosts = await response.json();
    displayRepositoryPosts(importedPosts);
  } catch (error) {
    repoPostlist.textContent = "couldnt load";
    console.error(error);
  }
}loadRepoPosts(); 

    