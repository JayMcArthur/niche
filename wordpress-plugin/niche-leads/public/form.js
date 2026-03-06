document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("niche-lead-form");
    if (!form) return;

    form.addEventListener("submit", function (e) {
        e.preventDefault();

        const formData = new FormData(form);
        formData.append("niche_nonce", niche_ajax.nonce);
        formData.append("action", "niche_submit");

        const msgBox = document.getElementById("niche-form-message");
        msgBox.innerHTML = "";

        const nameEl = form.querySelector('input[name="name"]');
        const phoneEl = form.querySelector('input[name="phone"]');

        const nameVal = nameEl ? nameEl.value.trim() : "";
        const phoneVal = phoneEl ? phoneEl.value.trim() : "";

        if (nameEl && !nameVal) {
            msgBox.innerHTML = `<div class="niche-error">Please enter your name.</div>`;
            return;
        }

        if (phoneEl) {
            // E.164 basic check: + followed by 10-15 digits
            const e164 = /^\+\d{10,15}$/;
            if (!e164.test(phoneVal)) {
                msgBox.innerHTML = `<div class="niche-error">Phone must be in international format like +15551234567.</div>`;
                return;
            }
        }

        fetch(niche_ajax.ajax_url, {
            method: "POST",
            body: formData
        })
            .then(async (res) => {

                const text = await res.text();

                // If WordPress killed request (nonce fail)
                if (text === "-1") {
                    throw new Error("Security check failed.");
                }

                try {
                    return JSON.parse(text);
                } catch (e) {
                    console.error("Invalid JSON response:", text);
                    throw new Error("Invalid server response.");
                }

            })
            .then(data => {

                const msgBox = document.getElementById("niche-form-message");

                if (data.success) {

                    const message = data.data?.message || "Thank you!";
                    const redirect = data.data?.redirect || "";

                    msgBox.innerHTML = `<div class="niche-success">${message}</div>`;
                    form.reset();

                    if (redirect) {
                        setTimeout(() => {
                            window.location.href = redirect;
                        }, 1500);
                    }

                } else {

                    const errorMsg = data.data?.message || "Submission failed.";
                    msgBox.innerHTML = `<div class="niche-error">${errorMsg}</div>`;
                }

            })
            .catch((err) => {
                console.error(err);
                alert(err.message || "Unexpected error.");
            });

    });

});