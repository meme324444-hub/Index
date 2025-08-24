# Design System Diagram

```mermaid
graph TD
    A[Design System] --> B[Color Palette]
    A --> C[Typography]
    A --> D[UI Components]
    A --> E[Layout System]
    
    B --> B1[Primary: Blue Gradients]
    B --> B2[Accents: Neon Colors]
    B --> B3[Text: White/Light Grays]
    B --> B4[Background: Dark Theme]
    
    C --> C1[Inter Font Family]
    C --> C2[Regular Weight 400]
    C --> C3[Semi-Bold Weight 600]
    C --> C4[Bold Weight 700]
    
    D --> D1[Buttons]
    D --> D2[Cards]
    D --> D3[Navigation]
    
    D1 --> D1A[Glassmorphism Effect]
    D1 --> D1B[Neon Gradient Border]
    D1 --> D1C[Hover Animations]
    
    D2 --> D2A[Tutorial Cards]
    D2 --> D2B[Difficulty Indicators]
    D2 --> D2C[Hover Effects]
    
    D3 --> D3A[Header Navigation]
    D3 --> D3B[Back Links]
    D3 --> D3C[Mobile Responsive]
    
    E --> E1[CSS Grid Layout]
    E --> E2[Flexbox Alignment]
    E --> E3[Responsive Breakpoints]
    
    style A fill:#667eea,stroke:#fff,color:#fff
    style B fill:#764ba2,stroke:#fff,color:#fff
    style C fill:#00f2fe,stroke:#fff,color:#fff
    style D fill:#ff00cc,stroke:#fff,color:#fff
    style E fill:#2a5298,stroke:#fff,color:#fff