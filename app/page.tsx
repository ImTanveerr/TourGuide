import { CallToAction } from "@/components/landing/CallToAction";
import { Categories } from "@/components/landing/Categories";
import { Destinations } from "@/components/landing/Destinations";
import { FeaturedTours } from "@/components/landing/FeaturedTours";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { LandingDataProvider } from "@/components/landing/LandingData";
import { Testimonials } from "@/components/landing/Testimonials";
import { TopGuides } from "@/components/landing/TopGuides";
import { WhyChooseUs } from "@/components/landing/WhyChooseUs";

export default function Home() {
  return (
    <LandingDataProvider>
      <Hero />
      <Categories />
      <FeaturedTours />
      <Destinations />
      <HowItWorks />
      <TopGuides />
      <WhyChooseUs />
      <Testimonials />
      <CallToAction />
    </LandingDataProvider>
  );
}
