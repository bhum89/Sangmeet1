export const speakText = (text) => {
    if ("speechSynthesis" in window) {
        console.log("Speaking:", text); //Check if function is called
        const synth = window.speechSynthesis;
        const utterance = new SpeechSynthesisUtterance(text);

        utterance.lang = "en-US"; //Set language
        utterance.rate = 1; //Normal speed
        utterance.pitch = 1; //Normal pitch

        synth.speak(utterance);
    } else {
        console.error("Text-to-Speech is not supported in this browser.");
    }
    
};
export const stopSpeech = () => {
    if ("speechSynthesis" in window) {
        const synth = window.speechSynthesis;
        synth.cancel();
    }
};
