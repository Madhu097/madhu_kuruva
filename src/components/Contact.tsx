import {
  useState,
  useEffect,
  useRef,
  type FormEvent,
  type ChangeEvent,
} from 'react';

import {
  Send,
  Mail,
  Linkedin,
  Github,
  MessageCircle,
  PhoneCall,
  ArrowUp,
} from 'lucide-react';

export default function Contact() {
  const sectionRef = useRef<HTMLElement>(null);

  const [isVisible, setIsVisible] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [showFlyingMessage, setShowFlyingMessage] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // n8n Production Webhook URL
  const N8N_WEBHOOK_URL =
    'https://released-engaged-institution-melissa.trycloudflare.com/webhook/portfolio-contact';

  // Section visibility animation
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  // Contact form submission
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isSubmitting) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch(N8N_WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          message: formData.message.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || 'Unable to submit your message.'
        );
      }

      // Successful submission
      setSubmitted(true);
      setShowFlyingMessage(true);

      setTimeout(() => {
        setSubmitted(false);

        setFormData({
          name: '',
          email: '',
          message: '',
        });
      }, 3000);

      setTimeout(() => {
        setShowFlyingMessage(false);
      }, 1800);

    } catch (err) {
      console.error('Contact form submission failed:', err);

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to send your message. Please try again.'
      );

    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle input changes
  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Social links
  const socialLinks = [
    {
      icon: Github,
      label: 'GitHub',
      href: 'https://github.com/Madhu097',
      color: 'hover:text-white',
    },
    {
      icon: Linkedin,
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/in/madhukuruva9/',
      color: 'hover:text-blue-400',
    },
    {
      icon: MessageCircle,
      label: 'WhatsApp',
      href: 'https://wa.me/916281198769',
      color: 'hover:text-green-400',
    },
    {
      icon: Mail,
      label: 'Gmail',
      href: 'https://mail.google.com/mail/?view=cm&fs=1&to=madhukuruva20@gmail.com',
      color: 'hover:text-purple-400',
    },
    {
      icon: PhoneCall,
      label: 'Call',
      href: 'tel:+916281198769',
      color: 'hover:text-emerald-400',
    },
  ];

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="min-h-screen bg-background pt-16 sm:pt-24 md:pt-32 pb-4 sm:pb-6 px-4 sm:px-6 relative overflow-hidden flex flex-col justify-between"
    >
      {/* Background effects */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 left-1/4 w-64 sm:w-96 h-64 sm:h-96 bg-accent rounded-full blur-[150px]" />

        <div className="absolute bottom-20 right-1/4 w-64 sm:w-96 h-64 sm:h-96 bg-accentHover rounded-full blur-[150px]" />
      </div>

      <div className="max-w-6xl mx-auto relative z-10">

        {/* Heading */}
        <div
          className={`text-center mb-12 md:mb-20 transition-all duration-1000 ${
            isVisible
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 translate-y-10'
          }`}
        >
          <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-4">
            Let's Connect
          </h2>

          <p className="text-gray-400 text-sm sm:text-base md:text-lg max-w-2xl mx-auto">
            Have a project in mind? Let's create something extraordinary together
          </p>

          <div className="h-px w-24 bg-white/20 rounded-full mx-auto mt-6" />
        </div>

        <div className="grid md:grid-cols-2 gap-8 md:gap-12">

          {/* Left section */}
          <div
            className={`space-y-6 md:space-y-8 transition-all duration-1000 delay-300 ${
              isVisible
                ? 'opacity-100 translate-x-0'
                : 'opacity-0 -translate-x-20'
            }`}
          >
            <div>
              <h3 className="text-2xl sm:text-3xl font-bold text-white mb-4 md:mb-6">
                Get in Touch
              </h3>

              <p className="text-gray-400 leading-relaxed mb-6 md:mb-8 text-sm sm:text-base">
                I'm always open to discussing new projects, creative ideas, or opportunities to be part of your vision. Drop me a message and let's start a conversation.
              </p>
            </div>

            {/* Contact details */}
            <div className="space-y-4 md:space-y-6">

              <a
                href="https://mail.google.com/mail/?view=cm&fs=1&to=madhukuruva20@gmail.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 bg-card backdrop-blur-sm border border-border rounded-xl hover:border-accent/50 transition-all duration-300 group"
              >
                <div className="w-10 sm:w-12 h-10 sm:h-12 bg-white/10 border border-white/15 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Mail className="w-5 sm:w-6 h-5 sm:h-6 text-white" />
                </div>

                <div className="flex-1">
                  <p className="text-secondaryText text-xs sm:text-sm">
                    Gmail
                  </p>

                  <p className="text-primaryText font-medium text-sm sm:text-base group-hover:text-accent transition-colors">
                    Madhukuruva20@gmail.com
                  </p>
                </div>
              </a>

              <div className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 bg-card backdrop-blur-sm border border-border rounded-xl hover:border-accent/50 transition-all duration-300">
                <div className="w-10 sm:w-12 h-10 sm:h-12 bg-white/10 border border-white/15 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Linkedin className="w-5 sm:w-6 h-5 sm:h-6 text-white" />
                </div>

                <div>
                  <p className="text-secondaryText text-xs sm:text-sm">
                    Location
                  </p>

                  <p className="text-primaryText font-medium text-sm sm:text-base">
                    India
                  </p>
                </div>
              </div>

            </div>

            {/* Social links */}
            <div>
              <p className="text-white font-medium mb-3 sm:mb-4 text-sm sm:text-base">
                Follow Me
              </p>

              <div className="flex gap-3 sm:gap-4">
                {socialLinks.map((social, index) => {
                  const Icon = social.icon;

                  return (
                    <a
                      key={index}
                      href={social.href}
                      target={
                        social.href.startsWith('http')
                          ? '_blank'
                          : undefined
                      }
                      rel={
                        social.href.startsWith('http')
                          ? 'noopener noreferrer'
                          : undefined
                      }
                      data-magnetic
                      className={`w-10 sm:w-12 h-10 sm:h-12 bg-white/5 backdrop-blur-sm border border-white/10 rounded-full flex items-center justify-center text-gray-400 text-sm ${social.color} transition-all duration-300 hover:scale-110 hover:border-white/30`}
                      aria-label={social.label}
                    >
                      <Icon className="w-4 sm:w-5 h-4 sm:h-5" />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right section - Contact form */}
          <div
            className={`transition-all duration-1000 delay-500 ${
              isVisible
                ? 'opacity-100 translate-x-0'
                : 'opacity-0 translate-x-20'
            }`}
          >
            <form
              onSubmit={handleSubmit}
              className="space-y-4 md:space-y-6 relative overflow-visible"
            >

              {/* Name */}
              <div>
                <label
                  htmlFor="name"
                  className="block text-white font-medium mb-2 text-sm sm:text-base"
                >
                  Name
                </label>

                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  maxLength={100}
                  autoComplete="name"
                  className="w-full px-4 sm:px-6 py-3 sm:py-4 bg-card backdrop-blur-sm border border-border rounded-xl text-primaryText placeholder-secondaryText text-sm sm:text-base focus:outline-none focus:border-accent transition-all duration-300"
                  placeholder="Your name"
                />
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-white font-medium mb-2 text-sm sm:text-base"
                >
                  Email
                </label>

                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  maxLength={254}
                  autoComplete="email"
                  className="w-full px-4 sm:px-6 py-3 sm:py-4 bg-card backdrop-blur-sm border border-border rounded-xl text-primaryText placeholder-secondaryText text-sm sm:text-base focus:outline-none focus:border-accent transition-all duration-300"
                  placeholder="your.email@example.com"
                />
              </div>

              {/* Message */}
              <div>
                <label
                  htmlFor="message"
                  className="block text-white font-medium mb-2 text-sm sm:text-base"
                >
                  Message
                </label>

                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  maxLength={5000}
                  rows={4}
                  className="w-full px-4 sm:px-6 py-3 sm:py-4 bg-card backdrop-blur-sm border border-border rounded-xl text-primaryText placeholder-secondaryText text-sm sm:text-base focus:outline-none focus:border-accent transition-all duration-300 resize-none"
                  placeholder="Tell me about your project or collaboration..."
                />
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={isSubmitting || submitted}
                data-magnetic
                className="group relative w-full px-6 sm:px-8 py-3 sm:py-4 bg-white rounded-xl text-black font-semibold text-sm sm:text-base overflow-hidden transition-all duration-300 hover:bg-white/90 hover:shadow-[0_0_30px_rgba(255,255,255,0.15)] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="relative z-10 flex items-center justify-center gap-2">

                  {submitted ? (
                    'Message Sent!'

                  ) : isSubmitting ? (
                    <>
                      <span className="relative flex items-center justify-center w-5 h-5 overflow-hidden">
                        <Send className="absolute w-4 sm:w-5 h-4 sm:h-5 text-white animate-[flyOut_1s_ease-in-out_infinite]" />
                      </span>

                      Sending...
                    </>

                  ) : (
                    <>
                      Send Message

                      <Send className="w-4 sm:w-5 h-4 sm:h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                    </>
                  )}

                </span>

                <style>{`
                  @keyframes flyOut {
                    0% {
                      transform: translate(-100%, 100%) scale(0.5);
                      opacity: 0;
                    }
                    20% {
                      opacity: 1;
                    }
                    80% {
                      transform: translate(100%, -100%) scale(1.2);
                      opacity: 1;
                    }
                    100% {
                      transform: translate(150%, -150%) scale(1.2);
                      opacity: 0;
                    }
                  }
                `}</style>

                <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
              </button>

              {/* Error message */}
              {error && (
                <p className="text-sm text-red-400 text-center">
                  {error}
                </p>
              )}

              {/* Success animation */}
              {showFlyingMessage && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <div className="flying-envelope">
                    <Mail className="flying-envelope-icon" />
                  </div>
                </div>
              )}

            </form>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer
        className={`mt-8 md:mt-12 pb-4 transition-all duration-1000 delay-700 ${
          isVisible
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-10'
        }`}
      >
        <div className="h-px w-full bg-gradient-to-r from-transparent via-white/20 to-transparent mb-4" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 max-w-6xl mx-auto px-2">

          <p className="text-gray-400 text-[10px] sm:text-xs text-center sm:text-left">
            © 2025 Madhu Kuruva. Built with React, Tailwind CSS & passion.
          </p>

          <button
            onClick={() =>
              window.scrollTo({
                top: 0,
                behavior: 'smooth',
              })
            }
            className="w-10 h-10 bg-card backdrop-blur-sm border border-border rounded-full flex items-center justify-center text-primaryText hover:text-white hover:border-white/40 hover:bg-white/10 hover:shadow-[0_0_15px_rgba(255,255,255,0.1)] transition-all duration-300 group cursor-pointer z-50 animate-bounce hover:animate-none"
            aria-label="Go to top"
          >
            <ArrowUp className="w-5 h-5 group-hover:-translate-y-1 transition-transform" />
          </button>

        </div>
      </footer>
    </section>
  );
}