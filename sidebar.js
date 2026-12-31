// Yeah, I don't like this code. Fix it later

class capturecard2VideoSidebar{
	constructor(capturecard2Video){
		this.cap2vid = capturecard2Video;
		window.addEventListener('keydown', this.onkey.bind(this));
		setInterval(this.refreshDevices.bind(this), 1000)

		this.settingbar = document.createElement('div');
		this.settingbar.id = "settingbar"

		this.videobottom = document.createElement('div');
		this.videobottom.id = "videobottom"
		this.settingbar.appendChild(this.videobottom);

		this.videobottomother = document.createElement('div');
		this.videobottomother.id = "videobottomother";
		this.settingbar.appendChild(this.videobottomother);

		this.muteButton = document.createElement('button');
		this.muteButton.textContent = 'Unmute (m)';
		this.muteButton.onclick = this.toggleMute.bind(this);
		this.videobottomother.appendChild(this.muteButton);

		this.widthElement = document.createElement('input');
		this.widthElement.onchange = (object) => {
		this.videoSettings.width = object.srcElement.value
			cap2vid.changeDevice()
		}
		this.widthElement.value = this.cap2vid.videoProperties.width;
		this.videobottom.appendChild(this.widthElement)

		this.heightElement = document.createElement('input');
		this.heightElement.onchange = (object) => {
			videoSettings.height = object.srcElement.value
			cap2vid.changeDevice()
		}
		this.heightElement.value = this.cap2vid.videoProperties.height;
		this.videobottom.appendChild(this.heightElement)

		this.hoverbar = document.createElement('div');
		this.hoverbar.id = "hoverbar"

		this.devices = document.createElement('div');
		this.devices.id = "devices"
		this.settingbar.appendChild(this.devices);

		this.fpsElement = document.createElement('input');
		this.fpsElement.onchange = (object) => {
			videoSettings.fps = object.srcElement.value
			cap2vid.changeDevice()
		}
		this.fpsElement.value = this.cap2vid.videoProperties.fps;
		this.videobottom.appendChild(this.fpsElement)

		this.helpElement = document.createElement('button');
		this.helpElement.onclick = this.openHelp;
		this.helpElement.textContent = "Binds (?)";
		this.videobottomother.appendChild(this.helpElement)

		this.refreshElement = document.createElement('button');

		if(this.cap2vid.video.requestPictureInPicture){
			this.pipElement = document.createElement('button');
			this.pipElement.onclick = this.cap2vid.video.requestPictureInPicture;
			this.pipElement.textContent = "Picture in Picture (p)"
			this.videobottomother.appendChild(this.pipElement);
		}

		this.refreshElement.onclick = this.getDevices;

		document.body.appendChild(this.hoverbar);
		document.body.appendChild(this.settingbar);

		this.refreshDevices()

	}

	selectDevice(device){
		const selected = this.cap2vid.videoProperties.deviceId;
		if("video" in device) selected.video = device.video;
		if("audio" in device) selected.audio = device.audio;
		this.cap2vid.changeDevice();
	}

	toggleMute(){
		this.cap2vid.video.muted = !this.cap2vid.video.muted
		if(this.cap2vid.video.muted == true){
			this.muteButton.textContent = "Unmute (m)"
		}else{
			this.muteButton.textContent = "Mute (m)"
		}
	}

	async getInputDevices(){
		const devices = [];
		for(const input of await this.cap2vid.mediaDevices.enumerateDevices()){
			if(input.kind !== "videoinput" && input.kind !== "audioinput") continue;
			const type = input.kind === "videoinput" ? "video" : "audio";

			// Pair a card's video and audio only when they share a known group.
			let device = input.groupId && devices.find(item =>
				item.groupId === input.groupId && !(type in item)
			);
			if(!device){
				device = {groupId: input.groupId, label: "Null/Default"};
				devices.push(device);
			}
			if(input.label && (type === "video" || device.label === "Null/Default")){
				device.label = input.label;
			}
			device[type] = input.deviceId;
		}
		return devices;
	}

	async refreshDevices(){
		// Keep the last list on a failed poll. An explicit C press reports the error.
		const devices = await this.getInputDevices().catch(() => null);
		if(!devices) return;
		this.devices.textContent = "";
		const selected = this.cap2vid.videoProperties.deviceId;
		for(const device of devices){
			const button = document.createElement("button");
			const icon = document.createElement("i");
			if("video" in device && "audio" in device){
				button.id = "vaButton";
				icon.className = device.video === selected.video && device.audio === selected.audio
					? "bi bi-camera-video-fill" : "bi bi-collection-play-fill";
			}else if("video" in device){
				button.id = "videoButton";
				icon.className = device.video === selected.video ? "bi bi-camera-video-fill" : "bi bi-camera-video";
			}else{
				button.id = "audioButton";
				icon.className = device.audio === selected.audio ? "bi bi-speaker-fill" : "bi bi-speaker";
			}
			button.append(icon, device.label);
			button.onclick = () => this.selectDevice(device);
			this.devices.appendChild(button);
		}
	}
	// This is a programming warcrime
	openHelp(){
		let helpstring = `Keybinds:
-- Best for efficency
f : Fullscreen (or double click video)
l : Lock/Hide mouse cursor (or single click video)
m : Mutes and unmutes
c : Changes device`
		if(this.cap2vid.video.requestPictureInPicture){
			helpstring+=`
p : Request Picture in Picture`
		}
		helpstring+=`
-- Other
? or / : Show Help page
w : Set width
h : Set height
s : Set FPS`
		alert(helpstring)
	}
	onkey(e){ 
		if(e.key == "f"){
			document.body.requestFullscreen();
		}
		if(e.key == "l"){
			document.body.requestPointerLock();
		}
		if(e.key == "w"){
			this.cap2vid.videoProperties.width = prompt("What width do you want to set?", this.cap2vid.videoProperties.width);
		}
		if(e.key == "h"){
			this.cap2vid.videoProperties.height = prompt("What height do you want to set?", this.cap2vid.videoProperties.height);
		}
		if(e.key == "s"){
			this.cap2vid.videoProperties.fps = prompt("What FPS do you want to set?", this.cap2vid.videoProperties.fps);
		}
		if(e.key == "p"){
			console.log("PiP is not a avaliable function on firefox, so yeah.")
		this.cap2vid.video.requestPictureInPicture();
		}
		if(e.key == "?" || e.key == "/"){
			this.openHelp();
		}
		if(e.key == "m"){
			this.toggleMute();
		}
		if(e.key === "c" && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey){
			this.getInputDevices().then(devices => {
				if(!devices.length){
					alert("No devices found!");
					return;
				}
				const list = devices.map((device, index) => {
					const type = ["video", "audio"].filter(key => key in device).join(" + ");
					return index + ": " + device.label + " (" + type + ")";
				}).join("\n");
				const answer = prompt("What device do you want to use?\n" + list);
				if(answer === null || !/^\d+$/.test(answer.trim())) return;
				const device = devices[Number(answer)];
				if(device) this.selectDevice(device);
			}, error => alert("Could not list devices: " + error.message));
		}
	}
}
