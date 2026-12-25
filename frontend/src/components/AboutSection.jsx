import React from 'react';
import { experience } from '../data/site';
import CutHeading from './ui/CutHeading';

export default function AboutSection() {
  return (
    <section id="about" className="section about" data-tone="paper" aria-labelledby="about-heading">
      <div className="shell">
        <CutHeading id="about-heading" lines={['I’m Tanvir.', 'I edit like an engineer.']} />
        <div className="about-grid">
          <div className="about-copy">
            <p className="lead">I have a computer science degree, and it shows in the edit. I look at where people leave a video, then fix that second.</p>
            <p className="soft">The repetitive parts run on Python pipelines I built myself. That leaves more hours for pacing, sound and story.</p>
            <p className="soft">
              <strong>58 jobs completed on Upwork</strong>, Top Rated, with a <strong>100% Job Success score</strong>. <strong>More than 30 million views</strong> along the way. I work remotely from Bangladesh, mostly with brands in the US.
            </p>
          </div>
          <ol className="jobs">
            {experience.map((job) => (
              <li key={job.where} className="job">
                <span className="job-when tc">{job.when}</span>
                <div>
                  <h3>{job.where}</h3>
                  <p>{job.role}</p>
                  <p className="soft">{job.note}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
