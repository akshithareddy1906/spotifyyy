console.log('Lets write JavaScript');
let currentSong = new Audio();
let songs;
let currFolder;
// Select buttons
let play = document.querySelector("#play");
let previous = document.querySelector("#previous");
let next = document.querySelector("#next");
function formatTime(seconds) {
    let minutes = Math.floor(seconds / 60);
    let secs = seconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

async function getSongs(folder){
    currFolder = folder;
    let a = await fetch(`http://127.0.0.1:5500/${folder}/`)
    let response = await a.text();
    let div= document.createElement("div")
    div.innerHTML=response;
    let as=div.getElementsByTagName("a")
    let tempSongs=[];
    for (let index = 0; index < as.length; index++) {
        const element = as[index];
        if(element.href.endsWith(".mp3")){
           tempSongs.push(element.href.split(`/${folder}/`)[1])
        }   

    }
    return tempSongs;
    
}
const playMusic = (track,pause=false) => {
    //let audio = new Audio("/songs/" + track);
     // Stop any currently playing song
    currentSong.src =  `/${currFolder}/`+ track;
    if(!pause){
        currentSong.play();
        play.src = "pause.svg";
        play.classList.add("playing");  
    } else {
        play.classList.remove("playing");

    }
    // Update song info
    document.querySelector(".songinfo").innerHTML = track.replaceAll("%20", " ");;
    document.querySelector(".songtime").innerHTML = "00:00 / 00:00";
    //show all the songs in playlist
    let songUL = document.querySelector(".songList").getElementsByTagName("ul")[0];
    songUL.innerHTML = "";
    for (const song of songs) {
        songUL.innerHTML += `<li><img class = "invert" width="34" src="music.svg" alt=""> 
                            <div class="info">
                                <div> ${song.replaceAll("%20", " ")}</div>
                                <div>Akshitha</div>
                            </div>
                            <div class = "playnow">
                                <span>Play Now</span>
                                <img class = "invert" src="play.svg" alt=""></img>
                            </div> </li>`;            
        
    }
    //attach an event listener to each song
    Array.from(document.querySelector(".songList").getElementsByTagName("li")).forEach(e=>{
        e.addEventListener("click", () => { 
            let songName = e?.querySelector(".info")?.firstElementChild?.innerHTML.trim();
            console.log("Playing:", songName);
            playMusic(songName);
            
        });
        
    });
};
async function displayAlbums(){
    let a = await fetch(`http://127.0.0.1:5500/songs/`)
    let response = await a.text();
    let div= document.createElement("div");
    div.innerHTML=response;
    let anchors = div.getElementsByTagName("a");
    let cardContainer = document.querySelector(".cardContainer");
    let array = Array.from(anchors);
    for (let index = 0; index < array.length; index++) {
        const e = array[index];
        
    
        if(e.href.endsWith("/")){
            let folder = e.href.split("/").slice(-2)[0];
            // get the metadata of the folder
            try{
              let a = await fetch(`http://127.0.0.1:5500/songs/${folder}/info.json`);
            let response = await a.json();
            console.log(response);
            cardContainer.innerHTML += `<div data-folder="${folder}" class="card">
                          <div class="play">
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                  <path d="M5 20V4L19 12L5 20Z" stroke="#141B34" fill="#000" stroke-width="1.5"
                                  stroke-linejoin="round" />
                              </svg>
                          </div>
                          <img src="/songs/${folder}/cover.jpg" alt="">
                          <h2>${response.title}</h2>
                      </div>`;
                    } catch (err) {
                        console.warn(`Could not load metadata for ${folder}`, err);
                    }
          }
    };
    //load the playlist whenever card is cilcked
    Array.from(document.getElementsByClassName("card")).forEach(e=>{
        
        e.addEventListener("click", async item=>{
            songs = await getSongs(`songs/${item.currentTarget.dataset.folder}`);
            if (songs.length > 0) {
                playMusic(songs[0], true);
            }
        });
    });
}
        
                
                
                       

    
    


async function main(){
    

    //get the list of all the songs
    songs = await getSongs("songs/ncs");
    if (songs.length > 0) {
        playMusic(songs[0], true);
    }
    console.log(songs);
    //Display all the albums on the page
    displayAlbums();
    //attach an event listener to play,next and previous
    play.addEventListener("click",()=>{
        if(currentSong.paused){
            currentSong.play();
            play.src = "pause.svg"
           
            
        }
        else{
            currentSong.pause();
            play.src = "play.svg";
        }
    });
    // listen for timeupdate event
    currentSong.addEventListener("timeupdate", ()=>{
        
        document.querySelector(".songtime").innerHTML = 
        `${formatTime(Math.floor(currentSong.currentTime))}/${formatTime(Math.floor(currentSong.duration))}`;
        document.querySelector(".circle").style.left = (currentSong.currentTime/ currentSong.duration) * 100 + "%";

    });
    //add an event listener to seekbar
    document.querySelector(".seekbar").addEventListener("click", e=>{
        let percent = (e.offsetX/e.target.getBoundingClientRect().width) * 100;
        document.querySelector(".circle").style.left = percent + "%";
        currentSong.currentTime = ((currentSong.duration) * percent)/100
    })
    // add an event listener for hamburger
    document.querySelector(".hamburger").addEventListener("click",()=>{
        document.querySelector(".left").style.left = "0"
    })
    // add an event listener for close button
    document.querySelector(".close").addEventListener("click",()=>{
        document.querySelector(".left").style.left = "-120%"
    })
    // add an event listener to previous 
    previous.addEventListener("click",()=>{
        console.log("Previous clicked")
        let index = songs.indexOf(currentSong.src.split("/").slice(-1)[0]);
        if((index-1) >= 0 ){
        playMusic(songs[index-1]);
        }
    
    });
    // add an event listener to next
    next.addEventListener("click",()=>{
        currentSong.pause();
        console.log("Next clicked");
        let index = songs.indexOf(currentSong.src.split("/").slice(-1)[0]);
        if((index+1) < songs.length){
        playMusic(songs[index+1]);
        }
    
    
    });
    // add an event to volume
    document.querySelector(".range").getElementsByTagName("input")[0].addEventListener("change",(e)=>{
        console.log("Setting volume to",e.target.value,"/ 100");
        currentSong.volume = parseInt(e.target.value)/100;
    });
    
    
    
} 

main();
//e.addEventListener("click",element={
  //  console.log(e?.querySelector(".info")?.firstElementChild?.innerHTML); 
    //playMusic(e?.querySelector(".info")?.firstElementChild?.innerHTML?.trim());
    //document.querySelector(".songtime").innerHTML = "00:00 / 00:00"
// document.querySelector(".songinfo").innerHTML = currentTrack
// add an event listener to previous 
/*previous.addEventListener("click",()=>{
    console.log("Previous clicked")
    console.log(cuurentSong)

})
// add an event listener to next
next.addEventListener("click",()=>{
    console.log("Next clicked")
    console.log(cuurentSong.src)


})
*/
