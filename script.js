document.addEventListener('DOMContentLoaded', () => {
    // 1. Set Current Year in Footer
    const currentYearSpan = document.getElementById('currentYear');
    if (currentYearSpan) {
        currentYearSpan.textContent = new Date().getFullYear();
    }

    // 2. Navbar Scroll Effect
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // 3. Mobile Menu Toggle
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const closeMenuBtn = document.getElementById('closeMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    const mobileNavLinks = document.querySelectorAll('.mobile-nav-links a');

    if (mobileMenuBtn && closeMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileMenu.classList.add('active');
            document.body.style.overflow = 'hidden'; // Prevent scrolling
        });

        closeMenuBtn.addEventListener('click', () => {
            mobileMenu.classList.remove('active');
            document.body.style.overflow = '';
        });

        // Close menu when clicking a link
        mobileNavLinks.forEach(link => {
            link.addEventListener('click', () => {
                mobileMenu.classList.remove('active');
                document.body.style.overflow = '';
            });
        });
    }

    // 4. Scroll Reveal Animations (Intersection Observer)
    const revealElements = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
    
    const revealOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const revealOnScroll = new IntersectionObserver(function(entries, observer) {
        entries.forEach(entry => {
            if (!entry.isIntersecting) {
                return;
            } else {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, revealOptions);

    revealElements.forEach(el => {
        revealOnScroll.observe(el);
    });

    // 5. FAQ Accordion
    const accordionHeaders = document.querySelectorAll('.accordion-header');

    accordionHeaders.forEach(header => {
        header.addEventListener('click', () => {
            // Toggle current active state
            const isActive = header.classList.contains('active');
            
            // Close all other accordions
            accordionHeaders.forEach(otherHeader => {
                otherHeader.classList.remove('active');
                otherHeader.nextElementSibling.style.maxHeight = null;
            });

            // If it wasn't active, open it
            if (!isActive) {
                header.classList.add('active');
                const content = header.nextElementSibling;
                content.style.maxHeight = content.scrollHeight + "px";
            }
        });
    });

    // 6. Form Submission Simulation
    const joinForm = document.getElementById('joinForm');
    const formStatus = document.getElementById('formStatus');
    const submitBtn = document.getElementById('submitBtn');

    if (joinForm) {
        // Real-time validation
        const requiredElements = joinForm.querySelectorAll('input[required], select[required], textarea[required]');
        
        const validateElement = (el) => {
            if (el.value.trim() !== '' && el.checkValidity()) {
                el.classList.add('valid');
                el.classList.remove('invalid');
            } else {
                el.classList.add('invalid');
                el.classList.remove('valid');
            }
        };

        requiredElements.forEach(el => {
            el.addEventListener('input', () => {
                if (el.classList.contains('invalid') || el.classList.contains('valid')) {
                    validateElement(el);
                }
            });
            el.addEventListener('blur', () => {
                if (el.value.trim() !== '') {
                    validateElement(el);
                }
            });
            el.addEventListener('change', () => {
                if (el.tagName === 'SELECT') {
                    validateElement(el);
                }
            });
        });

        joinForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Basic Honeypot Check
            const honeypot = joinForm.elements['b_name'].value;
            if (honeypot !== "") {
                return false; // Spam bot detected
            }

            // Change button state
            const originalBtnHtml = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="ph-bold ph-spinner ph-spin"></i> <span>Envoi en cours...</span>';
            submitBtn.disabled = true;

            try {
                if (typeof emailjs === 'undefined') {
                    throw new Error("Le service d'e-mail n'a pas pu se charger. Vérifiez votre connexion internet ou désactivez votre bloqueur de publicités.");
                }

                // Gather form data to an object
                const formData = new FormData(joinForm);
                const templateParams = Object.fromEntries(formData.entries());

                // Send data to EmailJS
                emailjs.send('service_3lf0xzr', 'template_nu28w5i', templateParams)
                .then(() => {
                    formStatus.className = 'form-status success';
                    formStatus.innerHTML = '<i class="ph-fill ph-check-circle"></i> <b>Candidature envoyée avec succès !</b><br>Notre comité étudiera votre profil et vous recontactera sous peu.';
                    joinForm.reset();
                    requiredElements.forEach(el => el.classList.remove('valid', 'invalid'));
                }, (error) => {
                    console.error("Erreur EmailJS:", error);
                    formStatus.className = 'form-status error';
                    formStatus.innerHTML = '<i class="ph-fill ph-warning-circle"></i> Oops! Une erreur est survenue lors de l\'envoi (' + (error.text || error.message || 'Erreur inconnue') + ').';
                })
                .finally(() => {
                    // Reset button
                    submitBtn.innerHTML = originalBtnHtml;
                    submitBtn.disabled = false;
                    
                    // Hide message after 8 seconds if it was successful
                    if (formStatus.classList.contains('success')) {
                        setTimeout(() => {
                            formStatus.style.display = 'none';
                            formStatus.className = 'form-status';
                        }, 8000);
                    } else {
                        formStatus.style.display = 'block';
                    }
                });
            } catch (err) {
                console.error("Exception interceptée:", err);
                formStatus.className = 'form-status error';
                formStatus.innerHTML = '<i class="ph-fill ph-warning-circle"></i> ' + err.message;
                formStatus.style.display = 'block';
                submitBtn.innerHTML = originalBtnHtml;
                submitBtn.disabled = false;
            }
        });
    }
});
