import { motion, useReducedMotion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1];

/** Fades and lifts a block the first time it enters the viewport. */
export const Reveal = ({
  children,
  delay = 0,
  y = 20,
  duration = 0.62,
  amount = 0.2,
  as = "div",
  style,
}) => {
  const reduceMotion = useReducedMotion();
  const MotionTag = motion[as] || motion.div;

  return (
    <MotionTag
      initial={reduceMotion ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration, ease: EASE, delay }}
      style={style}
    >
      {children}
    </MotionTag>
  );
};
