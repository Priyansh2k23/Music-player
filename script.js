let currentSong = new Audio();
let songs;
let currFolder;

function secondsToMinutesSeconds(seconds) {
    if (isNaN(seconds) || seconds < 0) {
        return "00:00";
    }
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    const formattedMinutes = String(minutes).padStart(2, '0');
    const formattedSeconds = String(remainingSeconds).padStart(2, '0');
    return `${formattedMinutes}:${formattedSeconds}`;
}

async function getsongs(folder) {
    currFolder = folder;
    let a = await fetch(`${folder}/`);
    let response = await a.text();
    let div = document.createElement("div");
    div.innerHTML = response;
    let as = div.getElementsByTagName("a");
    songs = [];
    for (let index = 0; index < as.length; index++) {
        const element = as[index];
        if (element.href.endsWith(".mp3")) {
            songs.push(element.href.split(`/${folder}/`)[1].replaceAll("/", ""));
        }
    }

    //show all the songs in playlist
    let songUL = document.querySelector(".songList").getElementsByTagName("ul")[0];
    songUL.innerHTML = "";
    for (const song of songs) {
        songUL.innerHTML += `<li> <img class="invert" src="music.svg" alt="">
         <div class="info">
         <div>${song.replaceAll("%20", " ").replaceAll("/", "").replaceAll("%5D", "").replaceAll("%5B", "")}</div>
         <div>Song Artist</div>
         </div>
         <div class="playnow">
             <span>Play Now</span>
             <img class="invert" src="play.svg" alt="">
         </div>
     </li>`;
    }

    // attach an event listener to each song
    Array.from(document.querySelector(".songList").getElementsByTagName("li")).forEach(e => {
        e.addEventListener("click", element => {
            playmusic(e.querySelector(".info").firstElementChild.innerHTML.trim());
        });
    });

    return songs;
}

const playmusic = (track, pause = false) => {
    currentSong.src = `/${currFolder}/` + track;
    if (!pause) {
        currentSong.play();
        play.src = "pause.svg";
        document.querySelector(".songinfo").innerHTML = decodeURI(track);
        localStorage.setItem("lastPlayedSong", track);
    }
    document.querySelector(".songtime").innerHTML = "00:00/00:00";
};

const displayLastPlayedSongInfo = () => {
    const lastPlayedSong = localStorage.getItem("lastPlayedSong");
    if (lastPlayedSong && currFolder) {
        playmusic(lastPlayedSong, true);
        document.querySelector(".songinfo").innerHTML = decodeURI(lastPlayedSong);
    }
};

async function displayAlbums() {
    let a = await fetch(`songs/`);
    let response = await a.text();
    let div = document.createElement("div");
    div.innerHTML = response;
    let anchors = div.getElementsByTagName("a");
    let cardContainer = document.querySelector(".cardContainer");
    let array = Array.from(anchors);
    for (let index = 0; index < array.length; index++) {
        const e = array[index];
        if (e.href.includes("/songs/")) {
            let folder = e.href.split("/").slice(-2)[1];
            let a = await fetch(`songs/${folder}/info.json`);
            let response = await a.json();
            cardContainer.innerHTML += `<div data-folder="${folder}" class="card rounded">
            <div class="play">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none"
                    xmlns="http://www.w3.org/2000/svg">
                    <circle cx="12" cy="12" r="12" fill="#4CAF50" />
                    <path
                        d="M18.8906 12.846C18.5371 14.189 16.8667 15.138 13.5257 17.0361C10.296 18.8709 8.6812 19.7884 7.37983 19.4196C6.8418 19.2671 6.35159 18.9776 5.95624 18.5787C5 17.6139 5 15.7426 5 12C5 8.2574 5 6.3861 5.95624 5.42132C6.35159 5.02245 6.8418 4.73288 7.37983 4.58042C8.6812 4.21165 10.296 5.12907 13.5257 6.96393C16.8667 8.86197 18.5371 9.811 18.8906 11.154C19.0365 11.7084 19.0365 12.2916 18.8906 12.846Z"
                        stroke="#141B34" stroke-width="1.5" stroke-linejoin="round" />
                </svg>
            </div>
            <img src="songs/${folder}/cover.jpeg" alt="" />
            <h2>${response.title}</h2>
            <p>${response.description}</p>
        </div>`;

            // load the playlist whenever card is clicked 
            Array.from(document.getElementsByClassName("card")).forEach(e => {
                e.addEventListener("click", async item => {
                    songs = await getsongs(`songs/${item.currentTarget.dataset.folder}`);
                    document.querySelector(".left").style.left = "0%";
                });
            });
        }
    }
}

async function main() {
    await displayAlbums();
    // Don't call getsongs here; let user select an album/card
}

// attach event listener to play, next and previous
play.addEventListener("click", () => {
    if (currentSong.paused) {
        currentSong.play();
        play.src = "pause.svg";
    } else {
        currentSong.pause();
        play.src = "play.svg";
    }
});

currentSong.addEventListener("timeupdate", () => {
    document.querySelector(".songtime").innerHTML = `${secondsToMinutesSeconds(currentSong.currentTime)}/${secondsToMinutesSeconds(currentSong.duration)}`;
    document.querySelector(".circle").style.left = (currentSong.currentTime / currentSong.duration * 100) + "%";
});

document.querySelector(".seekbar").addEventListener("click", e => {
    let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
    document.querySelector(".circle").style.left = percent + "%";
    currentSong.currentTime = ((currentSong.duration) * percent) / 100;
});

document.querySelector(".hamburger").addEventListener("click", e => {
    document.querySelector(".left").style.left = "0%";
});

function toggleCloseButtonVisibility() {
    const closeButton = document.querySelector(".close");
    if (window.innerWidth > 768) {
        closeButton.style.display = "none";
    } else {
        closeButton.style.display = "block";
    }
}

document.querySelector(".close").addEventListener("click", e => {
    document.querySelector(".left").style.left = "-150%";
});

window.addEventListener("resize", toggleCloseButtonVisibility);
toggleCloseButtonVisibility();

previous.addEventListener("click", () => {
    currentSong.pause();
    const currentIndex = songs.indexOf(currentSong.src.split("/").slice(-1)[0]);
    if ((currentIndex - 1) >= 0) {
        playmusic(songs[currentIndex - 1]);
    }
});

next.addEventListener("click", () => {
    currentSong.pause();
    const currentIndex = songs.indexOf(currentSong.src.split("/").slice(-1)[0]);
    if ((currentIndex + 1) < songs.length) {
        playmusic(songs[currentIndex + 1]);
    }
});

document.querySelector(".range").getElementsByTagName("input")[0].addEventListener("change", (e) => {
    currentSong.volume = parseInt(e.target.value) / 100;
});

main();

window.onload = displayLastPlayedSongInfo;