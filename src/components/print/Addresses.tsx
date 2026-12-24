import { meta, person } from "@/content/site";

/** Where to find the site and the profile. Only shown on paper, where nobody can press a button. */
export function Addresses() {
  return (
    <p className="addresses">
      {[meta.url, person.linkedIn].map((address) => (
        <a key={address} href={address}>
          {address.replace("https://", "")}
        </a>
      ))}
    </p>
  );
}
