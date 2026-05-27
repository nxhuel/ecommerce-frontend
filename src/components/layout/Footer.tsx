import { Link } from "@tanstack/react-router";
import { Store, Instagram, Facebook, Mail, MapPin, Phone } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-20 border-t bg-muted/40">
      <div className="container mx-auto grid gap-10 px-4 py-12 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-hero">
              <Store className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-bold">Bazar Porteño</span>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            Tu bazar de confianza en el corazón de CABA. Calidad, diseño y atención personalizada desde 1998.
          </p>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold">Tienda</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/catalogo" className="hover:text-foreground">Catálogo</Link></li>
            <li><Link to="/favoritos" className="hover:text-foreground">Favoritos</Link></li>
            <li><Link to="/carrito" className="hover:text-foreground">Carrito</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold">Cuenta</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/login" className="hover:text-foreground">Ingresar</Link></li>
            <li><Link to="/registro" className="hover:text-foreground">Crear cuenta</Link></li>
            <li><Link to="/perfil" className="hover:text-foreground">Mi perfil</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold">Contacto</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-center gap-2"><MapPin className="h-4 w-4" /> Av. Corrientes 1234, CABA</li>
            <li className="flex items-center gap-2"><Phone className="h-4 w-4" /> +54 11 4555-0000</li>
            <li className="flex items-center gap-2"><Mail className="h-4 w-4" /> hola@bazarporteno.com.ar</li>
          </ul>
          <div className="mt-4 flex gap-3">
            <a href="#" className="text-muted-foreground hover:text-primary"><Instagram className="h-5 w-5" /></a>
            <a href="#" className="text-muted-foreground hover:text-primary"><Facebook className="h-5 w-5" /></a>
          </div>
        </div>
      </div>
      <div className="border-t py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Bazar Porteño — Hecho con ♥ en Buenos Aires
      </div>
    </footer>
  );
}
