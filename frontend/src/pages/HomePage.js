import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight, CheckCircle, Shield, Zap, Phone, MapPin,
  Wrench, TrendingUp, ShoppingBag, Star, Clock, Users, Award
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://127.0.0.1:8000';

const FAQ_ITEMS = [
  {
    q: "How does doorstep pickup work?",
    a: "After you book a repair online, our technician will come to your address at your chosen time slot. They pick up your phone, bring it to our lab, repair it, and deliver it back — all at no extra charge.",
  },
  {
    q: "How long does a repair take?",
    a: "Most repairs (screen, battery, charging port) are completed within 2–4 hours. Complex repairs may take up to 24 hours. You will be notified as soon as your phone is ready.",
  },
  {
    q: "What warranty do I get on repairs?",
    a: "All repairs come with a 90-day warranty on parts and labour. If the same issue reoccurs within 90 days, we fix it free of charge.",
  },
  {
    q: "Are the spare parts genuine?",
    a: "We use OEM-quality or original spare parts for all repairs. The type of part used and its grade will be confirmed with you before the repair begins — no surprises.",
  },
  {
    q: "Is pickup and delivery free?",
    a: "Yes — pickup and delivery within Patna is completely free. There are no hidden charges. You only pay for the repair itself.",
  },
  {
    q: "Can I walk into the store instead?",
    a: "Absolutely. You can walk into our store at A.G Colony, Patna anytime between 10 AM – 8 PM (Monday–Saturday) and 11 AM – 6 PM (Sunday). No appointment needed.",
  },
  {
    q: "What phones do you repair?",
    a: "We repair all major brands — Samsung, Apple, OnePlus, Xiaomi, Realme, Vivo, Oppo, and more. If your brand isn't listed, call us and we'll check availability.",
  },
  {
    q: "Will my data be safe?",
    a: "Your data is completely safe. Our technicians only work on hardware — they do not access your phone's data or apps. We recommend taking a backup before handing over your device as a precaution.",
  },
  {
    q: "What if the repair cost is higher than the estimate?",
    a: "The price shown online is an estimate based on the issues you select. The final cost is confirmed only after physical inspection at our lab. If the cost changes, we always inform you first — we never proceed without your approval.",
  },
  {
    q: "How do I track my repair?",
    a: "If you book while logged in, you can track your repair status in real-time from your dashboard at every stage — from pickup to delivery.",
  },
];

function FAQSection() {
  const [openIdx, setOpenIdx] = React.useState(null);
  return (
    <div className="space-y-3">
      {FAQ_ITEMS.map((item, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.04 }}
          viewport={{ once: true }}
          className="glass-card overflow-hidden"
        >
          <button
            onClick={() => setOpenIdx(openIdx === i ? null : i)}
            className="w-full flex items-center justify-between gap-4 p-5 text-left hover:bg-white/2 transition-colors"
          >
            <span className="font-semibold text-sm md:text-base text-white pr-2">{item.q}</span>
            <span className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center transition-all duration-300 ${openIdx === i ? "bg-[#00E599] text-black rotate-45" : "bg-white/10 text-gray-400"}`}>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M6 2v8M2 6h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </span>
          </button>
          {openIdx === i && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              <p className="px-5 pb-5 text-gray-400 text-sm leading-relaxed border-t border-white/5 pt-4">
                {item.a}
              </p>
            </motion.div>
          )}
        </motion.div>
      ))}
    </div>
  );
}


const HomePage = () => {
  const navigate = useNavigate();

  const services = [
    {
      icon: <Wrench className="w-8 h-8" />,
      title: "Phone Repair",
      desc: "Screen, battery, camera & more. Expert repair with genuine parts. 90-day warranty on all repairs.",
      cta: "Book Repair",
      path: '/repair',
      badge: "Most Popular",
      color: "#00E599",
      highlight: true,
    },
    {
      icon: <TrendingUp className="w-8 h-8" />,
      title: "Sell Your Phone",
      desc: "Get the best price for your old phone. Instant quote in 60 seconds. Free pickup anywhere in Patna.",
      cta: "Get Price Now",
      path: '/sell',
      badge: null,
      color: "#2F54EB",
      highlight: false,
    },
    {
      icon: <ShoppingBag className="w-8 h-8" />,
      title: "Buy Certified Phones",
      desc: "Quality-checked refurbished phones with warranty. Best prices. Trusted by thousands in Patna.",
      cta: "Browse Phones",
      path: '/buy',
      badge: null,
      color: "#8B5CF6",
      highlight: false,
    },
  ];

  const repairSteps = [
    { step: "1", title: "Select Your Phone", desc: "Choose your brand & model" },
    { step: "2", title: "Pick the Issue", desc: "Tell us what needs fixing" },
    { step: "3", title: "Get Instant Estimate", desc: "Transparent pricing upfront" },
    { step: "4", title: "Book & Relax", desc: "Doorstep pickup or walk in" },
  ];

  const stats = [
    { value: "5,000+", label: "Phones Repaired", icon: <Wrench className="w-5 h-5" /> },
    { value: "4.9★", label: "Customer Rating", icon: <Star className="w-5 h-5" /> },
    { value: "90 Day", label: "Repair Warranty", icon: <Award className="w-5 h-5" /> },
    { value: "2 Hrs", label: "Avg Repair Time", icon: <Clock className="w-5 h-5" /> },
  ];

  const repairIssues = [
    { name: "Screen Repair", price: "₹999", icon: "📱" },
    { name: "Battery Replacement", price: "₹699", icon: "🔋" },
    { name: "Camera Fix", price: "₹799", icon: "📷" },
    { name: "Speaker Repair", price: "₹499", icon: "🔊" },
    { name: "Charging Port", price: "₹599", icon: "⚡" },
    { name: "Water Damage", price: "₹1,499", icon: "💧" },
  ];

  return (
    <div className="min-h-screen bg-[#0A0A0A]">
      {/* Hero */}
      <section className="relative overflow-hidden" style={{
        background: 'linear-gradient(135deg, rgba(0,229,153,0.08) 0%, #0A0A0A 50%, rgba(47,84,235,0.06) 100%)'
      }}>
        {/* Subtle grid pattern */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
            backgroundSize: '60px 60px'
          }}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32 relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 bg-[#00E599]/10 border border-[#00E599]/20 rounded-full px-4 py-2 text-[#00E599] text-sm font-medium mb-6">
                <Wrench className="w-4 h-4" />
                Patna's #1 Phone Repair & Exchange Store
              </div>
              <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6 leading-tight">
                Your Phone Problems,{' '}
                <span className="text-gradient">Solved Fast</span>
              </h1>
              <p className="text-base md:text-lg text-gray-400 mb-8 leading-relaxed">
                Expert repairs, best sell prices, certified refurbished phones — all under one roof in Patna. Trusted by 5,000+ customers.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <button
                  className="btn-primary flex items-center justify-center gap-2 text-base"
                  onClick={() => navigate('/repair')}
                >
                  <Wrench className="w-5 h-5" />
                  Book a Repair
                  <ArrowRight className="w-5 h-5" />
                </button>
                <button
                  className="btn-secondary flex items-center justify-center gap-2 text-base"
                  onClick={() => navigate('/sell')}
                >
                  <TrendingUp className="w-5 h-5" />
                  Sell My Phone
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-6 text-sm text-gray-400">
                <a
                  href="https://maps.app.goo.gl/V2d3FBUpEswKxdHX6"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:text-white transition-colors"
                >
                  <MapPin className="w-4 h-4 text-[#00E599]" />
                  A.G Colony, Patna, Bihar
                </a>
                <a
                  href="https://wa.me/919430203515"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:text-white transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#00E599]" />
                  +91 94302-03515
                </a>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative hidden lg:block"
            >
              <img
                src="https://images.unsplash.com/photo-1769755411824-4afe29a8de2c?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDN8MHwxfHNlYXJjaHwxfHxzbWFydHBob25lJTIwbW9kZXJuJTIwZGFyayUyMGJhY2tncm91bmR8ZW58MHx8fHwxNzcwODkyNTk1fDA&ixlib=rb-4.1.0&q=85"
                alt="Phone Repair"
                className="w-full h-auto animate-float rounded-2xl"
              />
              {/* Floating badge */}
              <div className="absolute -left-6 top-1/3 glass-card px-4 py-3 flex items-center gap-2">
                <div className="w-3 h-3 bg-[#00E599] rounded-full animate-pulse" />
                <span className="text-sm font-medium">90-Day Warranty</span>
              </div>
              <div className="absolute -right-4 bottom-1/4 glass-card px-4 py-3">
                <div className="text-2xl font-bold text-[#00E599]">5000+</div>
                <div className="text-xs text-gray-400">Phones Repaired</div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="bg-[#111] border-y border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                viewport={{ once: true }}
                className="flex items-center gap-3"
              >
                <div className="w-10 h-10 bg-[#00E599]/10 rounded-lg flex items-center justify-center text-[#00E599] flex-shrink-0">
                  {stat.icon}
                </div>
                <div>
                  <div className="text-xl font-bold text-white">{stat.value}</div>
                  <div className="text-xs text-gray-400">{stat.label}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="mb-12"
          >
            <h2 className="text-3xl md:text-5xl font-semibold mb-4">
              What We <span className="text-gradient">Offer</span>
            </h2>
            <p className="text-gray-400 text-base md:text-lg">
              Complete phone solutions — repair, sell, or buy. All in Patna.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {services.map((service, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -4 }}
                onClick={() => navigate(service.path)}
                className={`relative glass-card p-8 cursor-pointer group overflow-hidden ${
                  service.highlight ? 'border-[#00E599]/30' : ''
                }`}
                style={{
                  borderColor: service.highlight ? 'rgba(0,229,153,0.3)' : undefined,
                  background: service.highlight
                    ? 'linear-gradient(135deg, rgba(0,229,153,0.05) 0%, rgba(255,255,255,0.02) 100%)'
                    : undefined
                }}
              >
                {service.badge && (
                  <div className="absolute top-4 right-4 bg-[#00E599] text-black text-xs font-bold px-2 py-1 rounded-full">
                    {service.badge}
                  </div>
                )}
                <div
                  className="w-14 h-14 rounded-xl flex items-center justify-center mb-6"
                  style={{ background: `${service.color}15`, color: service.color }}
                >
                  {service.icon}
                </div>
                <h3 className="text-2xl font-bold mb-3">{service.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed mb-6">{service.desc}</p>
                <div
                  className="flex items-center gap-2 text-sm font-semibold group-hover:gap-3 transition-all duration-200"
                  style={{ color: service.color }}
                >
                  {service.cta}
                  <ArrowRight className="w-4 h-4" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Repair Issues Quick Grid */}
      <section className="py-16 md:py-24 bg-[#0F0F0F]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="mb-12"
          >
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
              <div>
                <h2 className="text-3xl md:text-5xl font-semibold mb-4">
                  Common <span className="text-gradient">Repairs</span>
                </h2>
                <p className="text-gray-400 text-base md:text-lg">
                  Transparent pricing. No surprises. Genuine parts.
                </p>
              </div>
              <button
                onClick={() => navigate('/repair')}
                className="btn-primary flex items-center gap-2 self-start md:self-auto"
              >
                Book Now <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {repairIssues.map((issue, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                viewport={{ once: true }}
                whileHover={{ scale: 1.02 }}
                onClick={() => navigate('/repair')}
                className="glass-card p-5 cursor-pointer hover:border-[#00E599]/30 transition-colors duration-200"
              >
                <div className="text-3xl mb-3">{issue.icon}</div>
                <h4 className="font-semibold mb-1">{issue.name}</h4>
                <p className="text-[#00E599] text-sm font-medium">Starts from {issue.price}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How Repair Works */}
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-5xl font-semibold mb-4">
              How Repair <span className="text-gradient">Works</span>
            </h2>
            <p className="text-gray-400 text-base md:text-lg max-w-2xl mx-auto">
              Book a repair in under 2 minutes. We handle the rest.
            </p>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {repairSteps.map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                viewport={{ once: true }}
                className="relative"
              >
                <div className="glass-card p-6 h-full">
                  <div className="w-12 h-12 bg-[#00E599] rounded-full flex items-center justify-center mb-4 text-black font-bold text-xl">
                    {item.step}
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                  <p className="text-gray-400 text-sm">{item.desc}</p>
                </div>
                {idx < repairSteps.length - 1 && (
                  <div className="hidden lg:block absolute top-1/2 -right-4 w-8 h-0.5 bg-[#27272A]" />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Trust Us */}
      <section className="py-16 md:py-24 bg-[#0F0F0F]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-5xl font-semibold mb-6">
                Why Patna <span className="text-gradient">Trusts</span> Us
              </h2>
              <div className="space-y-5">
                {[
                  { title: "Genuine Parts Only", desc: "We use OEM and certified parts. No cheap substitutes." },
                  { title: "90-Day Repair Warranty", desc: "Every repair is covered. If it breaks, we fix it free." },
                  { title: "Transparent Pricing", desc: "You see the price before we touch your phone. No surprises." },
                  { title: "Expert Technicians", desc: "5+ years experience. 5,000+ devices repaired successfully." },
                  { title: "Data Privacy Guaranteed", desc: "Complete data security during and after every repair." },
                ].map((point, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: i * 0.08 }}
                    viewport={{ once: true }}
                    className="flex items-start gap-4"
                  >
                    <div className="w-6 h-6 bg-[#00E599] rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <CheckCircle className="w-4 h-4 text-black" />
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1">{point.title}</h3>
                      <p className="text-gray-400 text-sm">{point.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              <img
                src="https://images.unsplash.com/photo-1769604031798-91ebd0b08db3?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxODl8MHwxfHNlYXJjaHwzfHxJbmRpYW4lMjBwZXJzb24lMjB1c2luZyUyMHNtYXJ0cGhvbmUlMjBoYXBweXxlbnwwfHx8fDE3NzA4OTI2MjR8MA&ixlib=rb-4.1.0&q=85"
                alt="Happy Customer"
                className="w-full h-auto rounded-2xl"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="py-16 md:py-24 bg-[#0D0D0D]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Frequently Asked <span className="text-gradient">Questions</span>
            </h2>
            <p className="text-gray-400">Everything you need to know about our services</p>
          </motion.div>
          <FAQSection />
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 md:py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-5xl font-semibold mb-6">
              Phone Broken? Let's Fix It <span className="text-gradient">Today</span>
            </h2>
            <p className="text-gray-400 text-base md:text-lg mb-8">
              Free doorstep pickup. Expert repair. 90-day warranty. Same-day service available.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                className="btn-primary flex items-center justify-center gap-2"
                onClick={() => navigate('/repair')}
              >
                <Wrench className="w-5 h-5" />
                Book a Repair
                <ArrowRight className="w-5 h-5" />
              </button>
              <a
                href="https://wa.me/919430203515"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary flex items-center justify-center gap-2"
              >
                <Phone className="w-5 h-5" />
                Chat on WhatsApp
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#111] border-t border-white/5 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-400">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-[#00E599] rounded-md flex items-center justify-center">
                <Phone className="w-3 h-3 text-black" />
              </div>
              <span className="font-semibold text-white">PhoneXchange Patna</span>
            </div>
            <div className="flex flex-wrap justify-center gap-6">
              <a href="https://maps.app.goo.gl/V2d3FBUpEswKxdHX6" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors flex items-center gap-1">
                <MapPin className="w-3 h-3" /> A.G Colony, Patna
              </a>
              <a href="tel:+919430203515" className="hover:text-white transition-colors flex items-center gap-1">
                <Phone className="w-3 h-3" /> +91 94302-03515
              </a>
            </div>
            <div>© 2025 PhoneXchange. All rights reserved.</div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
