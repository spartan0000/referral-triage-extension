
document.addEventListener("DOMContentLoaded", async () => {
    const [tab] = await chrome.tabs.query({active: true, currentWindow: true});

    chrome.scripting.executeScript({
        target: {tabId: tab.id},
        function: extractReferralData
    });
});

chrome.runtime.onMessage.addListener((message) => {
    if (message.type === "triageResult") {
        const { recommendation, reason } = message;
        document.getElementById("result").textContent = `Recommendation: ${recommendation}\nReason: ${reason}`;
    }
});

function extractReferralData() {
    console.log("extracting referral data");
    const referralText = document.body.innerText;
    const patientAge = document.querySelector('.patient-age')?.textContent;
    const patientGender = document.querySelector('.patient-gender')?.textContent;
    const referralReason = document.querySelector('.referral-reason')?.textContent;
    const diagnosis = document.querySelector('.diagnosis')?.textContent;
    const imaging = document.querySelector('.imaging')?.textContent;

    console.log(`extracted - ${patientAge}, ${patientGender}, ${referralReason}, ${diagnosis}, ${imaging}, ${referralText}`);

    fetch("http://127.0.0.1:8000/referral", {
        method: "POST",
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
            age: parseInt(patientAge),
            gender: patientGender,
            referral_reason: referralReason,
            diagnosis: diagnosis,
            imaging: imaging,
            referral_text: referralText
        })
    })
    .then(r => r.json())
    .then(data => {
        console.log("Got response", data);
        chrome.runtime.sendMessage({
            type: "triageResult",
            recommendation: data.recommendation,
            reason: data.reason
        });
    })
    .catch(err => console.error("Error: ", err));
}
