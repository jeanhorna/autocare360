package com.autocare360.api.service.impl;

import com.autocare360.api.dto.request.LoginRequest;
import com.autocare360.api.dto.request.RegistroRequest;
import com.autocare360.api.dto.response.AuthResponse;
import com.autocare360.api.dto.response.UsuarioResponse;
import com.autocare360.api.exception.CodigoError;
import com.autocare360.api.exception.NegocioException;
import com.autocare360.api.mapper.UsuarioMapper;
import com.autocare360.api.security.JwtService;
import com.autocare360.api.security.ProteccionFuerzaBruta;
import com.autocare360.api.security.TokenGenerado;
import com.autocare360.api.security.UsuarioPrincipal;
import com.autocare360.api.service.AuthService;
import com.autocare360.api.service.UsuarioService;
import com.autocare360.api.util.Enmascarador;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.stereotype.Service;

import static net.logstash.logback.argument.StructuredArguments.kv;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final UsuarioService usuarioService;
    private final ProteccionFuerzaBruta proteccionFuerzaBruta;

    @Override
    public AuthResponse login(LoginRequest request) {
        String correo = UsuarioMapper.normalizarCorreo(request.correo());

        if (proteccionFuerzaBruta.estaBloqueado(correo)) {
            log.warn("Inicio de sesion bloqueado {} {}", kv("evento", "LOGIN_BLOQUEADO"),
                    kv("usuario", Enmascarador.correo(correo)));
            throw new NegocioException(CodigoError.DEMASIADOS_INTENTOS);
        }

        Authentication autenticacion;
        try {
            autenticacion = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(correo, request.contrasena()));
        } catch (AuthenticationException ex) {
            int intentos = proteccionFuerzaBruta.registrarFallo(correo);
            log.warn("Inicio de sesion fallido {} {} {}", kv("evento", "LOGIN_FALLIDO"),
                    kv("usuario", Enmascarador.correo(correo)), kv("intentos", intentos));
            throw ex;
        }
        proteccionFuerzaBruta.registrarExito(correo);

        UsuarioPrincipal principal = (UsuarioPrincipal) autenticacion.getPrincipal();
        TokenGenerado token = jwtService.generarToken(principal);
        log.info("Inicio de sesion exitoso {} {} {}", kv("evento", "LOGIN_EXITOSO"),
                kv("usuario", Enmascarador.correo(principal.getUsername())), kv("rol", principal.getRol()));

        return AuthResponse.bearer(token.token(), token.expiraEn(), usuarioService.obtener(principal.getIdUsuario()));
    }

    @Override
    public AuthResponse registrar(RegistroRequest request) {
        UsuarioResponse usuario = usuarioService.registrarCliente(request);
        UsuarioPrincipal principal = new UsuarioPrincipal(usuario.idUsuario(), usuario.correo(), null, usuario.rol());
        TokenGenerado token = jwtService.generarToken(principal);
        return AuthResponse.bearer(token.token(), token.expiraEn(), usuario);
    }
}