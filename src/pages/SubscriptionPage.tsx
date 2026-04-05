import { PageTransition } from "@/components/shared/PageTransition";
import { motion } from "framer-motion";
import { Check, Zap, Crown, Building2 } from "lucide-react";

const plans = [
  { name: "Free", price: "$0", period: "forever", icon: Zap, description: "Get started with basic features", features: ["5 general summary generations", "Basic transcription", "Email support", "1 user"], cta: "Current Plan", popular: false, disabled: true },
  { name: "Basic", price: "$10", period: "/month", icon: Zap, description: "For individual practitioners", features: ["5 generations per day", "General, Clinical & Technical summaries", "Audio upload support", "Priority email support", "Session history"], cta: "Upgrade", popular: false, disabled: false },
  { name: "Professional", price: "$40", period: "/month", icon: Crown, description: "For busy clinics", features: ["Unlimited generations", "All three summary types", "Advanced NLP models", "Priority support", "API access", "Custom templates"], cta: "Upgrade", popular: true, disabled: false },
  { name: "Enterprise", price: "Custom", period: "pricing", icon: Building2, description: "For hospitals & health systems", features: ["Everything in Professional", "Unlimited users", "Custom integrations", "Dedicated account manager", "SLA guarantee", "On-premise deployment", "HIPAA compliance"], cta: "Contact Sales", popular: false, disabled: false },
];

const SubscriptionPage = () => {
  return (
    <PageTransition>
      <div className="space-y-8">
        <div className="text-center max-w-xl mx-auto">
          <h1 className="text-2xl font-bold text-foreground">Subscription Plans</h1>
          <p className="text-muted-foreground mt-2">Choose the plan that fits your practice</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {plans.map((plan, i) => (
            <motion.div key={plan.name} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className={`glass-card-hover rounded-xl p-6 flex flex-col relative ${plan.popular ? "ring-2 ring-primary" : ""}`}>
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="gradient-primary text-primary-foreground text-xs font-medium px-3 py-1 rounded-full">Most Popular</span>
                </div>
              )}
              <div className="mb-4">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-3"><plan.icon className="w-5 h-5 text-primary" /></div>
                <h3 className="font-bold text-foreground">{plan.name}</h3>
                <p className="text-xs text-muted-foreground mt-1">{plan.description}</p>
              </div>
              <div className="mb-6">
                <span className="text-3xl font-bold text-foreground">{plan.price}</span>
                <span className="text-sm text-muted-foreground ml-1">{plan.period}</span>
              </div>
              <ul className="space-y-2.5 mb-6 flex-1">
                {plan.features.map((f, j) => (
                  <li key={j} className="flex items-start gap-2 text-sm text-muted-foreground"><Check className="w-4 h-4 text-success shrink-0 mt-0.5" />{f}</li>
                ))}
              </ul>
              <motion.button whileHover={{ scale: plan.disabled ? 1 : 1.02 }} whileTap={{ scale: plan.disabled ? 1 : 0.98 }} disabled={plan.disabled} className={`w-full py-2.5 rounded-lg font-medium text-sm transition-all ${plan.popular ? "gradient-primary text-primary-foreground shadow-lg shadow-primary/25" : plan.disabled ? "bg-muted text-muted-foreground cursor-default" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"}`}>
                {plan.cta}
              </motion.button>
            </motion.div>
          ))}
        </div>
      </div>
    </PageTransition>
  );
};

export default SubscriptionPage;