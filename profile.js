"use strict";

const list = document.querySelector("#repo-list");
const search = document.querySelector("#search");
const results = document.querySelector("#results");
document.querySelector("#search-control").hidden = false;

function filterRepositories() {
  const query = search.value.trim().toLowerCase();
  let matches = 0;
  for (const row of list.children) {
    const text = row.textContent + " " + (row.dataset.topics || "");
    row.hidden = !text.toLowerCase().includes(query);
    if (!row.hidden) matches++;
  }
  results.hidden = !query;
  results.textContent = matches ? `${matches} matching ${matches === 1 ? "repository" : "repositories"}` : "No repositories match your search.";
}

function repositoryRow(repo) {
  const row = document.createElement("li");
  const details = document.createElement("div");
  const heading = document.createElement("h3");
  const link = document.createElement("a");
  link.href = "https://github.com/fr2ad/" + encodeURIComponent(repo.name);
  link.textContent = repo.name;
  heading.append(link);
  details.append(heading);
  if (repo.description) {
    const description = document.createElement("p");
    description.textContent = repo.description;
    description.dir = "auto";
    details.append(description);
  }
  row.append(details);
  const metadata = [repo.language, repo.stargazers_count && `${repo.stargazers_count} ${repo.stargazers_count === 1 ? "star" : "stars"}`,
    repo.archived && "Archived", repo.fork && "Fork"].filter(Boolean);
  if (metadata.length) {
    const label = document.createElement("span");
    label.textContent = metadata.join(" · ");
    row.append(label);
  }
  row.dataset.topics = (repo.topics || []).join(" ");
  return row;
}

async function updateRepositories() {
  const repositories = [];
  let page = 1;
  while (true) {
    const response = await fetch(`https://api.github.com/users/fr2ad/repos?per_page=100&sort=updated&page=${page}`);
    if (!response.ok) return;
    const batch = await response.json();
    if (!Array.isArray(batch)) return;
    repositories.push(...batch.filter(repo => repo.private === false));
    if (batch.length < 100) break;
    page++;
  }
  if (repositories.length) {
    list.replaceChildren(...repositories.map(repositoryRow));
    filterRepositories();
  }
}

search.addEventListener("input", filterRepositories);
updateRepositories().catch(() => { /* Keep the pre-rendered public list if GitHub is unavailable. */ });
