/**
 * Comprehensive 4-Year B.Tech Engineering Formula Vault
 * Covers Maths I-IV, Computer Science, Electronics, Electrical, Mechanical, Civil, Physics & Chemistry.
 */

export const BTECH_FORMULAS = [
  // --- ENGINEERING MATHEMATICS I - IV ---
  {
    id: 'm1-01',
    title: 'Taylor Series Expansion',
    formula: 'f(x) = \\sum_{n=0}^{\\infty} \\frac{f^{(n)}(a)}{n!}(x - a)^n',
    subject: 'Engineering Mathematics',
    branch: 'Common',
    year: 'FE',
    topic: 'Calculus',
    description: 'Represents a function as an infinite sum of terms calculated from the values of its derivatives at a single point.',
    variables: [
      { key: 'a', label: 'Expansion Point (a)', default: 0 },
      { key: 'x', label: 'Evaluation Point (x)', default: 1 }
    ]
  },
  {
    id: 'm1-02',
    title: 'Eigenvalues & Characteristic Equation',
    formula: '\\det(A - \\lambda I) = 0',
    subject: 'Engineering Mathematics',
    branch: 'Common',
    year: 'FE',
    topic: 'Linear Algebra',
    description: 'Determines the eigenvalues (\\lambda) of a square matrix A.',
    variables: [
      { key: 'a11', label: 'a11', default: 4 },
      { key: 'a12', label: 'a12', default: 1 },
      { key: 'a21', label: 'a21', default: 2 },
      { key: 'a22', label: 'a22', default: 3 }
    ]
  },
  {
    id: 'm2-01',
    title: 'First-Order Linear Differential Equation',
    formula: '\\frac{dy}{dx} + P(x)y = Q(x) \\implies y \\cdot e^{\\int P dx} = \\int Q e^{\\int P dx} dx + C',
    subject: 'Engineering Mathematics',
    branch: 'Common',
    year: 'FE',
    topic: 'Differential Equations',
    description: 'General solution method using the Integrating Factor (IF = e^{\\int P dx}).'
  },
  {
    id: 'm3-01',
    title: 'Laplace Transform Definition',
    formula: '\\mathcal{L}\\{f(t)\\} = F(s) = \\int_{0}^{\\infty} e^{-st} f(t) dt',
    subject: 'Engineering Mathematics',
    branch: 'Common',
    year: 'SE',
    topic: 'Laplace Transforms',
    description: 'Transforms a time-domain function f(t) into a complex frequency-domain function F(s).'
  },
  {
    id: 'm3-02',
    title: 'Fourier Series Expansion',
    formula: 'f(x) = \\frac{a_0}{2} + \\sum_{n=1}^{\\infty} \\left( a_n \\cos\\frac{n\\pi x}{L} + b_n \\sin\\frac{n\\pi x}{L} \\right)',
    subject: 'Engineering Mathematics',
    branch: 'Common',
    year: 'SE',
    topic: 'Fourier Analysis',
    description: 'Decomposes any periodic function into a sum of sines and cosines.'
  },
  {
    id: 'm4-01',
    title: 'Cauchy-Integral Formula',
    formula: 'f(z_0) = \\frac{1}{2\\pi i} \\oint_C \\frac{f(z)}{z - z_0} dz',
    subject: 'Engineering Mathematics',
    branch: 'Common',
    year: 'SE',
    topic: 'Complex Variables',
    description: 'Evaluates contour integrals of analytic complex functions.'
  },
  {
    id: 'm4-02',
    title: 'Bayes Theorem',
    formula: 'P(A|B) = \\frac{P(B|A) \\cdot P(A)}{P(B)}',
    subject: 'Engineering Mathematics',
    branch: 'Common',
    year: 'SE',
    topic: 'Probability & Statistics',
    description: 'Calculates conditional probability of event A given prior knowledge B.',
    variables: [
      { key: 'pA', label: 'Prior P(A)', default: 0.01 },
      { key: 'pBA', label: 'Likelihood P(B|A)', default: 0.99 },
      { key: 'pB', label: 'Total P(B)', default: 0.05 }
    ]
  },

  // --- COMPUTER SCIENCE & IT ---
  {
    id: 'cs-01',
    title: 'Master Theorem for Divide & Conquer',
    formula: 'T(n) = a T\\left(\\frac{n}{b}\\right) + f(n) \\implies T(n) = \\Theta(n^{\\log_b a})',
    subject: 'Computer Science & IT',
    branch: 'CSE/IT',
    year: 'SE',
    topic: 'Algorithms',
    description: 'Provides an asymptotic bound for recurrence relations in divide-and-conquer algorithms.'
  },
  {
    id: 'cs-02',
    title: 'Shannon Channel Capacity',
    formula: 'C = B \\log_2 \\left( 1 + \\frac{S}{N} \\right)',
    subject: 'Computer Science & IT',
    branch: 'CSE/IT',
    year: 'TE',
    topic: 'Computer Networks',
    description: 'Maximum theoretical data rate of a noisy channel in bits/sec.',
    variables: [
      { key: 'B', label: 'Bandwidth (Hz)', default: 1000000 },
      { key: 'SNR', label: 'Signal-to-Noise Ratio (linear)', default: 1000 }
    ]
  },
  {
    id: 'cs-03',
    title: 'Page Table Address Translation',
    formula: '\\text{Physical Address} = (\\text{Frame Number} \\times \\text{Page Size}) + \\text{Offset}',
    subject: 'Computer Science & IT',
    branch: 'CSE/IT',
    year: 'TE',
    topic: 'Operating Systems',
    description: 'Translates a virtual memory address into a physical memory hardware location.'
  },

  // --- ELECTRONICS & ELECTRICAL ENGINEERING ---
  {
    id: 'ec-01',
    title: "Ohm's Law & Power Dissipation",
    formula: 'V = I \\cdot R \\quad , \\quad P = V \\cdot I = I^2 R = \\frac{V^2}{R}',
    subject: 'Electronics & Electrical',
    branch: 'ECE/EEE',
    year: 'FE',
    topic: 'Circuit Theory',
    description: 'Fundamental relationship between voltage V, current I, resistance R, and power P.',
    variables: [
      { key: 'V', label: 'Voltage V (Volts)', default: 12 },
      { key: 'R', label: 'Resistance R (Ohms)', default: 4 }
    ]
  },
  {
    id: 'ec-02',
    title: 'Second-Order System Transfer Function',
    formula: 'H(s) = \\frac{\\omega_n^2}{s^2 + 2\\zeta \\omega_n s + \\omega_n^2}',
    subject: 'Electronics & Electrical',
    branch: 'ECE/EEE',
    year: 'TE',
    topic: 'Control Systems',
    description: 'Standard transfer function for closed-loop 2nd order feedback systems.'
  },
  {
    id: 'ec-03',
    title: 'Discrete Fourier Transform (DFT)',
    formula: 'X[k] = \\sum_{n=0}^{N-1} x[n] \\, e^{-j \\frac{2\\pi}{N} k n}',
    subject: 'Electronics & Electrical',
    branch: 'ECE/EEE',
    year: 'TE',
    topic: 'Signals & Systems',
    description: 'Converts a finite sequence of discrete-time samples into discrete-frequency components.'
  },

  // --- MECHANICAL & CIVIL ENGINEERING ---
  {
    id: 'me-01',
    title: 'First Law of Thermodynamics',
    formula: '\\Delta U = Q - W',
    subject: 'Mechanical & Civil',
    branch: 'Mech/Civil',
    year: 'FE',
    topic: 'Thermodynamics',
    description: 'Conservation of energy for a closed thermodynamic system.',
    variables: [
      { key: 'Q', label: 'Heat Added Q (Joules)', default: 500 },
      { key: 'W', label: 'Work Done W (Joules)', default: 200 }
    ]
  },
  {
    id: 'me-02',
    title: "Bernoulli's Equation",
    formula: 'P + \\frac{1}{2}\\rho v^2 + \\rho g h = \\text{Constant}',
    subject: 'Mechanical & Civil',
    branch: 'Mech/Civil',
    year: 'SE',
    topic: 'Fluid Mechanics',
    description: 'States that an increase in fluid speed occurs simultaneously with a decrease in static pressure.'
  },
  {
    id: 'me-03',
    title: "Hooke's Law & Axial Stress/Strain",
    formula: '\\sigma = E \\cdot \\epsilon \\implies \\delta = \\frac{P L}{A E}',
    subject: 'Mechanical & Civil',
    branch: 'Mech/Civil',
    year: 'SE',
    topic: 'Strength of Materials',
    description: 'Relates axial force P, length L, cross-sectional area A, and Young Modulus E to elongation \\delta.',
    variables: [
      { key: 'P', label: 'Force P (N)', default: 10000 },
      { key: 'L', label: 'Length L (m)', default: 2 },
      { key: 'A', label: 'Area A (m²)', default: 0.001 },
      { key: 'E', label: 'Young Modulus E (Pa)', default: 210000000000 }
    ]
  },

  // --- ENGINEERING PHYSICS & CHEMISTRY ---
  {
    id: 'py-01',
    title: "Time-Independent Schrödinger Equation",
    formula: '-\\frac{\\hbar^2}{2m} \\nabla^2 \\psi + V(r)\\psi = E\\psi',
    subject: 'Basic Sciences',
    branch: 'Common',
    year: 'FE',
    topic: 'Engineering Physics',
    description: 'Describes quantum mechanical wave function \\psi and energy E of particles.'
  },
  {
    id: 'ch-01',
    title: 'Nernst Equation for Electrode Potential',
    formula: 'E = E^\\circ - \\frac{RT}{nF} \\ln Q',
    subject: 'Basic Sciences',
    branch: 'Common',
    year: 'FE',
    topic: 'Engineering Chemistry',
    description: 'Calculates the cell potential of an electrochemical cell under non-standard conditions.'
  }
];
