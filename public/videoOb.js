const videos = document.querySelectorAll(".autoplay")

const observer = new IntersectionObserver((entries)=>{
    entries.forEach((entry)=>{
        const video = entry.target;
        if(entry.isIntersecting && entry.intersectionRatio >= 0.6){
            video.play().catch(err => console.log(err))
        }else{
            video.pause()
        }
    })
},{threshold:0.6})


videos.forEach((video)=>{
    observer.observe(video)
})


const follow = document.querySelectorAll(".follow");

follow.forEach((follow)=>{
    follow.addEventListener("click",(e)=>{
        follow.innerHTML = follow.innerHTML === "follow" ? "following" : "follow";
    })
})

const islike = document.querySelectorAll(".islike");

islike.forEach((like)=>{
    like.addEventListener("click",(e)=>{
        like.classList.toggle("fa-solid");
        
    })
})


