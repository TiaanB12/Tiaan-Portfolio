import { Briefcase, GraduationCap, Rocket } from "lucide-react";

function About() {
  return (
    <section className="about" id="about">

      <div className="about-container">

        <p className="section-label">GET TO KNOW ME</p>

        <h2>About <span>Me</span></h2>

        <p className="about-description">
          I'm Tiaan Botes, a Diploma in Information Technology student at
          Nelson Mandela University, aiming to become a C# / .NET developer.
          C# is my strongest language: my highest mark is in Development
          Software III: C# (76%, with distinction).
        </p>

        <p className="about-description">
          I build full-stack applications with C#, ASP.NET Core and SQL
          Server, with React on the front end. I enjoy solving problems and
          turning ideas into working software.
        </p>

        <p className="about-description">
          One of my biggest projects is GradPulse, a team project where we
          built a postgraduate administration system, from designing the
          database to the APIs and the React front end. It includes SQL
          Server Row-Level Security. I'm also building a booking and ordering
          website for The Silver Fox Pub &amp; Grill as a personal project.
        </p>

        <div className="about-cards">

          <div className="about-card">
            <div className="card-icon"><GraduationCap size={24} /></div>
            <h3>Education</h3>
            <p>Diploma in IT</p>
            <span>Nelson Mandela University</span>
          </div>

          <div className="about-card">
            <div className="card-icon"><Briefcase size={24} /></div>
            <h3>Work Experience</h3>
            <p>4 years customer-facing work</p>
            <span>Hospitality and service roles</span>
          </div>

          <div className="about-card">
            <div className="card-icon"><Rocket size={24} /></div>
            <h3>Main Project</h3>
            <p>GradPulse</p>
            <span>Team project: ASP.NET Core 8, SQL Server and React</span>
          </div>

        </div>

      </div>

    </section>
  );
}

export default About;
