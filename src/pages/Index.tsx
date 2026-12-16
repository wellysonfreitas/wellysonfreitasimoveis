import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import AboutSection from "@/components/AboutSection";

import PropertiesSection from "@/components/PropertiesSection";
import FeaturedPropertiesSection from "@/components/FeaturedPropertiesSection";
import DifferentialsSection from "@/components/DifferentialsSection";
import ContactFormSection from "@/components/ContactFormSection";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <HeroSection />
        <FeaturedPropertiesSection />
        <PropertiesSection />
        <AboutSection />
        <DifferentialsSection />
        <ContactFormSection />
      </main>
      <Footer />
      <WhatsAppFloat />
    </div>
  );
};

export default Index;
