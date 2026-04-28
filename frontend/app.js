const genreSources = {
  accion: ["action", "action-adventure"],
  comedia: ["comedy", "comedy-drama"],
  terror: ["horror", "ghosts"],
  romance: ["romance"],
  "sci-fi": ["scifi"]
};

let movies = [];
let liked = [];

async function loadMovies(){
  try{
    const loadPromises = Object.entries(genreSources).flatMap(([genre, endpoints]) =>
      endpoints.map(async endpoint => {
        const response = await fetch(`https://api.sampleapis.com/movies/${endpoint}`);
        if(!response.ok) throw new Error(`Error cargando ${genre} desde ${endpoint}`);
        const data = await response.json();
        return data.slice(0, 10).map((movie, index) => ({
          id: `${genre}-${endpoint}-${index}`,
          title: movie.title || movie.name || "Película",
          genre,
          img: movie.posterURL || movie.image || movie.photos?.[0] || "../image.png"
        }));
      })
    );

    const results = await Promise.allSettled(loadPromises);
    movies = results
      .filter(result => result.status === "fulfilled")
      .flatMap(result => result.value);

    if(!movies.some(m => m.genre === "terror")){
      movies.push(
        {id:"fallback-terror-1", title:"El Conjuro", genre:"terror", img:"../conjuro4.png"},
        {id:"fallback-terror-2", title:"Terror en la Noche", genre:"terror", img:"../image.png"}
      );
    }

    if(localStorage.getItem("movie-logged") === "true"){
      render(movies);
    }
  }catch(error){
    console.error(error);
    const container = document.getElementById("movies");
    if(container){
      container.innerHTML = `<p class="error-msg">No se pudieron cargar las películas. Intenta de nuevo más tarde.</p>`;
    }
  }
}

function filterByGenre(genre){
  const filtered = movies.filter(m => m.genre === genre);
  if(filtered.length === 0){
    const container = document.getElementById("movies");
    container.innerHTML = `<p class="error-msg">No hay películas disponibles para ${genre}.</p>`;
    return;
  }
  render(filtered);
}

function updateUI(){
  const logged = localStorage.getItem("movie-logged") === "true";
  document.getElementById("auth").style.display = logged ? "none" : "block";
  document.getElementById("app-content").style.display = logged ? "block" : "none";

  if(logged){
    const name = localStorage.getItem("movie-name") || "Invitado";
    document.getElementById("user-name").textContent = name;
    render(movies);
  }
}

function login(){
  const user = document.getElementById("login-user").value.trim();
  const password = document.getElementById("login-password").value.trim();
  const msg = document.getElementById("login-msg");

  if(user !== "LuisFa" || password !== "fajardo123"){
    msg.textContent = "Usuario o contraseña incorrectos.";
    return;
  }

  localStorage.setItem("movie-logged", "true");
  localStorage.setItem("movie-name", user);
  msg.textContent = "";
  updateUI();
  render(movies);
}

function guestLogin(){
  localStorage.setItem("movie-logged", "true");
  localStorage.setItem("movie-name", "Invitado");
  document.getElementById("login-msg").textContent = "";
  updateUI();
  render(movies);
}

function logout(){
  localStorage.removeItem("movie-logged");
  localStorage.removeItem("movie-name");
  updateUI();
}

function render(list){
  const container = document.getElementById("movies");

  if(list.length === 0){
    container.innerHTML = `<p class="error-msg">No hay películas para mostrar.</p>`;
    return;
  }

  container.innerHTML = list.map(m=>`
    <div class="card">
      <img src="${m.img}">
      <div class="card-content">
        <h3>${m.title}</h3>
        <p>${m.genre}</p>
        <button class="like" onclick="like('${m.id}')">
          ${liked.includes(m.id) ? "❤️ Liked" : "🤍 Like"}
        </button>
      </div>
    </div>
  `).join("");
}

function like(id){
  if(liked.includes(id)){
    liked = liked.filter(i=>i!==id);
  }else{
    liked.push(id);
  }
  render(movies);
}

function filterMovies(){
  const value = document.getElementById("search").value.toLowerCase();

  const filtered = movies.filter(m =>
    m.title.toLowerCase().includes(value) ||
    m.genre.toLowerCase().includes(value)
  );

  render(filtered);
}

loadMovies();
updateUI();