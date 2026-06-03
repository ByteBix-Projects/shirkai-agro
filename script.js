document.addEventListener('DOMContentLoaded', () => {

  // ==========================================
  // 1. STICKY HEADER & ACTIVE NAV LINKS
  // ==========================================
  const header = document.getElementById('main-header');
  const sections = document.querySelectorAll('section');
  const navLinks = document.querySelectorAll('.nav-link');
  
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
    
    // Manual fallback active link tracking if IntersectionObserver isn't supported
    let current = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 150;
      const sectionHeight = section.clientHeight;
      if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
        current = section.getAttribute('id');
      }
    });

    if (current) {
      navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('data-sec') === current) {
          link.classList.add('active');
        }
      });
    }
  });

  // Intersection Observer for cleaner scroll entry active class states
  if ('IntersectionObserver' in window) {
    const observerOptions = {
      root: null,
      rootMargin: '-20% 0px -60% 0px',
      threshold: 0
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinks.forEach(link => {
            if (link.getAttribute('data-sec') === id) {
              link.classList.add('active');
            } else {
              link.classList.remove('active');
            }
          });
        }
      });
    }, observerOptions);

    sections.forEach(section => observer.observe(section));
  }

  // ==========================================
  // 2. MOBILE HAMBURGER MENU
  // ==========================================
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const navMenu = document.getElementById('nav-menu');
  const links = document.querySelectorAll('.nav-link, #nav-menu .btn');

  const toggleMobileMenu = () => {
    mobileMenuBtn.classList.toggle('open');
    navMenu.classList.toggle('open');
  };

  mobileMenuBtn.addEventListener('click', toggleMobileMenu);

  links.forEach(link => {
    link.addEventListener('click', () => {
      if (navMenu.classList.contains('open')) {
        toggleMobileMenu();
      }
    });
  });

  // ==========================================
  // 3. SMART SERVICE SELECTION FROM SERVICE CARDS
  // ==========================================
  const serviceLinks = document.querySelectorAll('.service-link');
  const contactSelect = document.getElementById('contact-service');

  serviceLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const serviceType = link.getAttribute('data-service');
      
      if (serviceType && contactSelect) {
        switch (serviceType) {
          case 'plantation':
            contactSelect.value = 'plantation';
            break;
          case 'agroforestry':
            contactSelect.value = 'agroforestry';
            break;
          case 'nursery':
            contactSelect.value = 'nursery';
            break;
          case 'environmental':
            contactSelect.value = 'environmental';
            break;
          case 'timber':
            contactSelect.value = 'site_visit'; // Or keep it related
            break;
        }
        
        // Custom message update to indicate selection
        const messageTextarea = document.getElementById('contact-message');
        if (messageTextarea) {
          messageTextarea.placeholder = `Tell us more about your ${serviceType} project requirements (soil, acreage, etc.)`;
        }
      }
    });
  });

  // ==========================================
  // 4. PLANTATION ESTIMATOR CALCULATOR (MODAL)
  // ==========================================
  const modal = document.getElementById('estimate-modal');
  const modalClose = document.getElementById('modal-close-btn');
  const calculatorLink = document.getElementById('footer-calculator-link');
  
  // Create a button dynamically in the "Why Choose Us" section to showcase the calculator
  const whyContent = document.querySelector('.why-content');
  if (whyContent) {
    const calcBtnContainer = document.createElement('div');
    calcBtnContainer.style.marginTop = '32px';
    calcBtnContainer.innerHTML = `
      <button class="btn btn-outline" id="why-calc-btn">
        <i class="fa-solid fa-calculator"></i> Run Plantation Grid Estimator
      </button>
    `;
    whyContent.appendChild(calcBtnContainer);
    
    document.getElementById('why-calc-btn').addEventListener('click', () => {
      openCalculatorModal();
    });
  }

  // Open Modal Functions
  const openCalculatorModal = () => {
    modal.classList.add('open');
    document.body.style.overflow = 'hidden'; // Lock background scroll
    calculateEstimate();
  };

  const closeCalculatorModal = () => {
    modal.classList.remove('open');
    document.body.style.overflow = 'auto'; // Unlock background scroll
  };

  if (calculatorLink) {
    calculatorLink.addEventListener('click', (e) => {
      e.preventDefault();
      openCalculatorModal();
    });
  }

  if (modalClose) {
    modalClose.addEventListener('click', closeCalculatorModal);
  }

  // Close modal when clicking outside content
  window.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeCalculatorModal();
    }
  });

  // Calculator Logic
  const calcSpecies = document.getElementById('calc-species');
  const calcArea = document.getElementById('calc-area');
  const resSpacing = document.getElementById('calc-res-spacing');
  const resSaplings = document.getElementById('calc-res-saplings');
  const resCost = document.getElementById('calc-res-cost');

  const calculateEstimate = () => {
    if (!calcSpecies || !calcArea) return;
    
    const selectedOption = calcSpecies.options[calcSpecies.selectedIndex];
    const spacing = selectedOption.getAttribute('data-spacing');
    const unitCost = parseInt(selectedOption.getAttribute('data-cost'), 10);
    const acres = parseFloat(calcArea.value) || 0;
    
    let plantsPerAcre = 435; // default 10x10
    if (spacing === '12x12') plantsPerAcre = 302;
    if (spacing === '15x15') plantsPerAcre = 193;

    const totalSaplings = Math.round(plantsPerAcre * acres);
    const totalCost = totalSaplings * unitCost;

    resSpacing.textContent = `${spacing} ft`;
    resSaplings.textContent = `${totalSaplings.toLocaleString()} saplings`;
    resCost.textContent = `₹${totalCost.toLocaleString()}`;
  };

  if (calcSpecies && calcArea) {
    calcSpecies.addEventListener('change', calculateEstimate);
    calcArea.addEventListener('input', calculateEstimate);
  }

  // Pass Estimate to Form Flow
  const modalConfirmBtn = document.getElementById('modal-confirm-btn');
  if (modalConfirmBtn) {
    modalConfirmBtn.addEventListener('click', () => {
      const selectedOption = calcSpecies.options[calcSpecies.selectedIndex];
      const speciesName = selectedOption.text.split(' - ')[0];
      const acres = calcArea.value;
      const saplings = resSaplings.textContent;
      const costEstimate = resCost.textContent;

      closeCalculatorModal();

      // Scroll to Contact
      const contactSection = document.getElementById('contact');
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: 'smooth' });
      }

      // Pre-populate Form
      if (contactSelect) {
        contactSelect.value = 'site_visit';
      }
      
      const formLocation = document.getElementById('contact-location');
      const formLand = document.getElementById('contact-land');
      const formMessage = document.getElementById('contact-message');
      
      if (formLand) formLand.value = `${acres} Acres`;
      if (formMessage) {
        formMessage.value = `Hi Shirkai team,\n\nI just ran the Grid Estimator for ${speciesName} across ${acres} Acre(s).\n\nEstimated saplings: ${saplings}\nEstimated cost: ${costEstimate}\n\nI would like to book a site visit to verify the soil type and finalize this estimate.`;
      }

      // Highlight the form briefly to prompt name/phone entry
      const formCard = document.querySelector('.contact-form-card');
      if (formCard) {
        formCard.style.outline = '3px solid var(--accent)';
        formCard.style.transform = 'scale(1.01)';
        setTimeout(() => {
          formCard.style.outline = 'none';
          formCard.style.transform = 'none';
        }, 1500);
      }

      // Focus on Name field
      const nameInput = document.getElementById('contact-name');
      if (nameInput) {
        setTimeout(() => nameInput.focus(), 800);
      }
    });
  }

  // ==========================================
  // 5. CONTACT LEAD FORM SUBMISSION
  // ==========================================
  const leadForm = document.getElementById('lead-form');
  const formSuccess = document.getElementById('form-success');

  if (leadForm && formSuccess) {
    leadForm.addEventListener('submit', (e) => {
      e.preventDefault();

      // Get values for client-side logging (simulates network POST)
      const formData = new FormData(leadForm);
      const submission = {
        name: formData.get('name'),
        phone: formData.get('phone'),
        email: formData.get('email'),
        service: formData.get('service'),
        location: formData.get('location'),
        land: formData.get('land'),
        message: formData.get('message'),
        submittedAt: new Date().toISOString()
      };

      console.log('Lead Form Submission successful:', submission);

      // Disable inputs during processing representation
      const submitBtn = document.getElementById('form-submit-btn');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Submitting...';
      }

      setTimeout(() => {
        // Show success banner
        formSuccess.style.display = 'flex';
        leadForm.style.display = 'none';
        
        // Scroll to success banner view
        formSuccess.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 1000);
    });
  }

});
