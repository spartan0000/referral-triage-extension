
document.addEventListener("DOMContentLoaded", () => {

    const [tab] = chrome.tabs.query({active: true, currentWindow: true});

    chrome.scripting.executeScript({
        target: {tabId: tab.id},
        function: extractReferralData
    })
})

function extractReferralData() {
    const referralText = document.body.innerText;
    const patientAge = document.querySelector('.patient-age')?.textContent;
    const patientGender = document.querySelector('.patient-gender')?.textContent;
    const referralReason = document.querySelector('.referral-reason')?.textContent;
    const diagnosis = document.querySelector('.diagnosis')?.textContent;
    const imaging = document.querySelector('.imaging')?.textContent;

    fetch("http://localhost:8000/referral", {
        method: "POST",
        body: JSON.stringify({
            age: patientAge,
            gender: patientGender,
            referral_reason: referralReason,
            diagnosis: diagnosis,
            imaging: imaging,
            text: referralText})
    })
    .then(r => r.json())
    .then(data => {
        document.getElementById("result").textContent = data.recommendation
        document.getElementById("reason").textContent = data.reason
    })
}   